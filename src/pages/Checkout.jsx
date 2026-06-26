
/**
 * PÁGINA: Checkout (Finalización de Compra)
 * 
 * FLUJO CORRECTO:
 * 1. El usuario llena el formulario de envío.
 * 2. Al hacer clic en "Ir a pagar", se guarda el contexto en sessionStorage
 *    y se abre el Widget de Wompi. NO se crea ningún pedido aquí.
 * 3. Si el usuario completa el pago → Wompi redirige a /pago-resultado
 *    donde SÍ se crea el pedido.
 * 4. Si el usuario CIERRA Wompi sin pagar → se queda en esta misma página
 *    con un mensaje de aviso. No se genera ningún pedido.
 */
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import { generarReferenciaWompi, abrirWidgetWompi } from '../services/wompiService'
import { CreditCard, Truck, AlertCircle, User, XCircle, RefreshCw } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'

function Checkout() {
  // SEO: Título de la página de checkout
  useSEO({
    titulo: 'Finalizar Compra',
    descripcion: 'Completa tu pedido de forma segura en SAMMERS-JEANS. Pagos con Nequi, Bancolombia y más.'
  })

  const { usuario, perfil } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { eliminarDelCarrito } = useCarrito()

  // Recibir los items seleccionados desde el Carrito
  const itemsAComprar = location.state?.itemsAComprar || []

  // Los hooks SIEMPRE deben estar antes de cualquier return condicional (Reglas de React)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  // null = sin acción previa | 'cerrado' = usuario cerró Wompi sin pagar
  const [estadoWidget, setEstadoWidget] = useState(null)

  // Datos del formulario de envio
  const [datosEnvio, setDatosEnvio] = useState({
    departamento: '',
    ciudad: '',
    direccion: '',
    detalles: ''
  })

  // Redireccionar si tratan de entrar directo sin items o sin login
  // (DEBE ir después de todos los hooks)
  if (!usuario) return <Navigate to="/login" />
  if (itemsAComprar.length === 0) return <Navigate to="/carrito" />

  // Calculos (Envio fijo de $14.000 como indicó el usuario)
  const COSTO_ENVIO = 14000
  const subtotal = itemsAComprar.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0)
  const total = subtotal + COSTO_ENVIO
  const totalArticulos = itemsAComprar.reduce((acc, i) => acc + i.cantidad, 0)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setDatosEnvio(prev => ({ ...prev, [name]: value }))
  }

  // Limpia los items comprados del carrito local (solo cuando el pago se confirma)
  const limpiarItemsPagados = () => {
    itemsAComprar.forEach(item => eliminarDelCarrito(item.id, item.talla))
  }

  // BLOQUE: Integración Wompi
  // IMPORTANTE: El pedido NO se crea aquí. Solo abrimos el widget.
  // El pedido se crea en PagoResultado.jsx una vez Wompi confirma el pago.
  const procesarPago = async (e) => {
    e.preventDefault()

    if (!datosEnvio.departamento || !datosEnvio.ciudad || !datosEnvio.direccion) {
      setError('Por favor completa todos los campos obligatorios del envío.')
      return
    }

    try {
      setCargando(true)
      setError(null)
      setEstadoWidget(null)

      // 1. Generar una referencia temporal (sin ID de pedido en BD todavía)
      //    Usamos el UID del usuario + timestamp para unicidad
      const referenciaTemp = `SAMMERS-${usuario.id.slice(0, 8)}-${Date.now()}`

      // 2. Guardar todos los datos necesarios en sessionStorage
      //    para recuperarlos en PagoResultado.jsx cuando Wompi confirme
      const contextoPago = {
        usuarioId: usuario.id,
        items: itemsAComprar,
        datosEnvio,
        subtotal,
        costoEnvio: COSTO_ENVIO,
        total,
        referencia: referenciaTemp
      }
      sessionStorage.setItem('sammers_checkout_context', JSON.stringify(contextoPago))

      // 3. Preparar datos del cliente para pre-llenar el formulario de Wompi
      const customerData = {
        email: usuario.email,
        fullName: `${perfil?.nombre || ''} ${perfil?.apellido || ''}`.trim(),
        phoneNumber: perfil?.telefono || '',
        phoneNumberPrefix: '+57',
        legalId: perfil?.numero_documento || '',
        legalIdType: perfil?.tipo_documento || 'CC'
      }

      // 4. Abrir el Widget de Wompi (sin haber creado ningún pedido)
      const transaction = await abrirWidgetWompi({
        amountInCents: total * 100,
        referencia: referenciaTemp,
        customerData
      })

      // 5. Evaluar el resultado del widget
      if (transaction && transaction.id) {
        // CASO A: El callback oficial de Wompi trajo el ID de transacción
        // Limpiamos el carrito y navegamos a la página de resultado
        limpiarItemsPagados()
        navigate(`/pago-resultado?id=${transaction.id}`)
      } else {
        // CASO B: La promise resolvió null.
        // Esto puede significar dos cosas:
        //   (1) El usuario cerró el widget sin pagar → mostrar aviso
        //   (2) Wompi redirigió via redirectUrl (Nequi/PSE) → el browser
        //       navegó automáticamente a /pago-resultado y esta línea
        //       nunca se verá porque el componente ya se desmontó.
        //
        // Para el caso (1), si el redirectUrl estaba activo y la sesión
        // fue interrumpida, mostramos el aviso estándar.
        setEstadoWidget('cerrado')
        setCargando(false)
      }

    } catch (err) {
      console.error(err)
      setError(`Hubo un error al abrir la pasarela de pago: ${err.message || 'Intenta nuevamente.'}`)
      setCargando(false)
    }
  }

  return (
    <>
      <section className="max-w-6xl mx-auto px-4 py-10 animate-fade-in">
        <h1 className="font-display text-3xl font-bold text-primary mb-8">
          Finalizar Compra
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Lado izquierdo: Formulario de Envio */}
          <div>
            <div className="bg-white border border-border rounded-xl p-6 shadow-sm mb-6">
              <h2 className="font-display font-bold text-xl text-primary mb-4 flex items-center gap-2">
                <User className="w-5 h-5" /> Datos del Cliente
              </h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-text-muted">Nombre</p>
                  <p className="font-medium text-text-primary capitalize">{perfil?.nombre} {perfil?.apellido}</p>
                </div>
                <div>
                  <p className="text-text-muted">Documento</p>
                  <p className="font-medium text-text-primary uppercase">{perfil?.tipo_documento} {perfil?.numero_documento}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-text-muted">Correo Electrónico</p>
                  <p className="font-medium text-text-primary">{usuario.email}</p>
                </div>
              </div>
            </div>

            <form id="formulario-envio" onSubmit={procesarPago} className="bg-white border border-border rounded-xl p-6 shadow-sm">
              <h2 className="font-display font-bold text-xl text-primary mb-6 flex items-center gap-2">
                <Truck className="w-5 h-5" /> Dirección de Envío
              </h2>

              {/* Mensaje de error técnico */}
              {error && (
                <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-lg text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* ── Aviso cuando el usuario cierra Wompi sin pagar ── */}
              {estadoWidget === 'cerrado' && (
                <div className="mb-6 p-5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-800 mb-1">
                      Pago no completado
                    </p>
                    <p className="text-sm text-amber-700">
                      Parece que cerraste la ventana de pago antes de finalizar.{' '}
                      <strong>No te preocupes, no se generó ningún pedido.</strong>{' '}
                      Vuelve a completar los pasos de pago cuando estés listo.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-secondary">Departamento <span className="text-error">*</span></label>
                  <select
                    name="departamento"
                    value={datosEnvio.departamento}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 bg-surface text-text-primary rounded-lg border border-border 
                             focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                  >
                    <option value="">Selecciona...</option>
                    <option value="Antioquia">Antioquia</option>
                    <option value="Atlantico">Atlántico</option>
                    <option value="Arauca">Arauca</option>
                    <option value="Bogota">Bogotá D.C.</option>
                    <option value="Cundinamarca">Cundinamarca</option>
                    <option value="Cordoba">Cordoba</option>
                    <option value="Quindio">Quindio</option>
                    <option value="Atlantico">Atlantico</option>
                    <option value="Bolivar">Bolivar</option>
                    <option value="Boyaca">Boyaca</option>
                    <option value="Caldas">Caldas</option>
                    <option value="Caqueta">Caqueta</option>
                    <option value="Cauca">Cauca</option>
                    <option value="Huila">Huila</option>
                    <option value="Magdalena">Magdalena</option>
                    <option value="Quindio">Quindio</option>
                    <option value="Risaralda">Risaralda</option>
                    <option value="Meta">Meta</option>
                    <option value="Norte de santander">Norte de santander</option>
                    <option value="Santander">Santander</option>
                    <option value="Sucre">Sucre</option>
                    <option value="Tolima">Tolima</option>
                    <option value="Nariño">Nariño</option>
                    <option value="Bolivar">Bolivar</option>
                    <option value="Choco">Choco</option>
                    <option value="La Guajira">La Guajira</option>
                    <option value="Putumayo">Putumayo</option>
                    <option value="Amazonas">Amazonas</option>
                    <option value="Guainia">Guainia</option>
                    <option value="Guaviare">Guaviare</option>
                    <option value="Arauca">Arauca</option>
                    <option value="Valle">Valle del Cauca</option>
                    <option value="Casanare">Casanare</option>

                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-secondary">Ciudad <span className="text-error">*</span></label>
                  <input
                    type="text"
                    name="ciudad"
                    placeholder="Ej: Medellín"
                    value={datosEnvio.ciudad}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 bg-surface text-text-primary rounded-lg border border-border 
                             focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-text-secondary">Dirección exacta <span className="text-error">*</span></label>
                  <input
                    type="text"
                    name="direccion"
                    placeholder="Ej: Calle 45 # 12-34"
                    value={datosEnvio.direccion}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 bg-surface text-text-primary rounded-lg border border-border 
                             focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-text-secondary">Barrio o Detalles adicionales (Opcional)</label>
                  <input
                    type="text"
                    name="detalles"
                    placeholder="Ej: Barrio El Poblado, Conjunto Los Andes, Torre 2, Apto 301"
                    value={datosEnvio.detalles}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bg-surface text-text-primary rounded-lg border border-border 
                             focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Lado derecho: Resumen Fijo */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-border rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="font-display font-bold text-xl text-primary mb-6">
                Tu Pedido
              </h2>

              {/* Items */}
              <div className="space-y-4 border-b border-border pb-6 mb-6">
                {itemsAComprar.map(item => (
                  <div key={`${item.id}-${item.talla}-checkout`} className="flex items-center gap-4">
                    <div className="w-16 h-20 rounded-lg overflow-hidden bg-surface border border-border shrink-0">
                      <img src={item.imagen} alt={item.nombre} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-text-primary text-sm line-clamp-1">{item.nombre}</h4>
                      <p className="text-xs text-text-secondary mt-0.5">Talla: {item.talla}</p>
                      <div className="flex justify-between items-center mt-2">
                        <span className="text-xs font-medium text-text-muted">Cant: {item.cantidad}</span>
                        <span className="text-sm font-bold text-primary">
                          $ {(Number(item.precio) * item.cantidad).toLocaleString('es-CO')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotales */}
              <div className="space-y-3 border-b border-border pb-6 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Subtotal ({totalArticulos} artículos)</span>
                  <span className="font-medium text-text-primary">$ {subtotal.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Envío Nacional</span>
                  <span className="font-medium text-text-primary">$ {COSTO_ENVIO.toLocaleString('es-CO')}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8">
                <span className="font-bold text-text-primary text-lg">Total</span>
                <span className="font-bold text-2xl text-primary">$ {total.toLocaleString('es-CO')} COP</span>
              </div>

              <button
                type="submit"
                form="formulario-envio"
                disabled={cargando}
                className="w-full bg-[#1A1A1A] hover:bg-black text-white py-4 rounded-xl font-display font-semibold transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {cargando ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Abriendo pasarela...
                  </>
                ) : estadoWidget === 'cerrado' ? (
                  <>
                    <RefreshCw className="w-5 h-5" /> Volver a intentar el pago
                  </>
                ) : (
                  <><CreditCard className="w-5 h-5" /> Ir a pagar</>
                )}
              </button>
              <p className="text-xs text-center text-text-muted mt-3">
                Serás redirigido a la pasarela segura de Wompi para elegir tu método de pago.
              </p>
            </div>
          </div>

        </div>
      </section>
    </>
  )
}

export default Checkout
