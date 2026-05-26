
/**
 * PÁGINA: Checkout (Finalización de Compra)
 * Gestiona el cierre de la transacción. Recopila la dirección de envío, 
 * calcula los costos totales (incluyendo envío fijo) y conecta con la 
 * pasarela de pagos (Wompi).
 */
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import { crearPedido } from '../services/pedidosService'
import { CreditCard, Truck, AlertCircle, User, CheckCircle, XCircle, FlaskConical } from 'lucide-react'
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
  const { limpiarCarrito, items: todosLosItems, eliminarDelCarrito } = useCarrito()

  // Recibir los items seleccionados desde el Carrito
  const itemsAComprar = location.state?.itemsAComprar || []

  // Redireccionar si tratan de entrar directo sin items o sin login
  if (!usuario) return <Navigate to="/login" />
  if (itemsAComprar.length === 0) return <Navigate to="/carrito" />

  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [mostrarModalSim, setMostrarModalSim] = useState(false)

  // Datos del formulario de envio
  const [datosEnvio, setDatosEnvio] = useState({
    departamento: '',
    ciudad: '',
    direccion: '',
    detalles: ''
  })

  // Calculos (Envio fijo de $14.000 como indico el usuario)
  const COSTO_ENVIO = 14000
  const subtotal = itemsAComprar.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0)
  const total = subtotal + COSTO_ENVIO
  const totalArticulos = itemsAComprar.reduce((acc, i) => acc + i.cantidad, 0)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setDatosEnvio(prev => ({ ...prev, [name]: value }))
  }

  // BLOQUE: Gestión de Pago
  // Ejecuta la limpieza del carrito local y redirige al usuario una vez 
  // que el pago es confirmado como exitoso.
  const onPagoAprobado = () => {
    itemsAComprar.forEach(item => eliminarDelCarrito(item.id, item.talla))
    navigate('/perfil?tab=pedidos')
  }

  // ----------------------------------------------------------------
  // MODO SIMULACIÓN (solo activo en localhost para desarrollo)
  // ----------------------------------------------------------------
  const ES_LOCALHOST = window.location.hostname === 'localhost'

  const procesarPagoSimulado = async (e) => {
    e.preventDefault()

    if (!datosEnvio.departamento || !datosEnvio.ciudad || !datosEnvio.direccion) {
      setError('Por favor completa todos los campos obligatorios del envío.')
      return
    }

    try {
      setCargando(true)
      setError(null)

      // 1. Crear pedido real en Supabase (el trigger descuenta el stock aquí)
      await crearPedido({
        usuarioId: usuario.id,
        items: itemsAComprar,
        datosEnvio,
        subtotal,
        costoEnvio: COSTO_ENVIO
      })

      // 2. Mostrar modal de simulación
      setMostrarModalSim(true)
      setCargando(false)

    } catch (err) {
      console.error(err)
      setError(`Hubo un error: ${err.message || 'Intenta nuevamente.'}`)
      setCargando(false)
    }
  }

  // BLOQUE: Integración Wompi (Producción)
  // Crea el registro del pedido en la base de datos y abre el widget de Wompi 
  // enviando el total en centavos y los datos de contacto del usuario.
  const procesarPagoWompi = async (e) => {
    e.preventDefault()

    if (!datosEnvio.departamento || !datosEnvio.ciudad || !datosEnvio.direccion) {
      setError('Por favor completa todos los campos obligatorios del envío.')
      return
    }

    try {
      setCargando(true)
      setError(null)

      const pedidoGuardado = await crearPedido({
        usuarioId: usuario.id,
        items: itemsAComprar,
        datosEnvio,
        subtotal,
        costoEnvio: COSTO_ENVIO
      })

      const checkout = new window.WidgetCheckout({
        currency: 'COP',
        amountInCents: total * 100,
        reference: `PEDIDO-${pedidoGuardado.id}-${Date.now()}`,
        publicKey: 'pub_test_Q5yDA9xoKdePzhS8XuAMLuLMB5LwW3lS',
        redirectUrl: `${window.location.origin}/perfil`,
        customerData: {
          email: usuario.email,
          fullName: `${perfil?.nombre || ''} ${perfil?.apellido || ''}`.trim(),
          phoneNumber: perfil?.telefono || '',
          phoneNumberPrefix: '+57',
          legalId: perfil?.numero_documento || '',
          legalIdType: perfil?.tipo_documento || 'CC'
        }
      })

      checkout.open((result) => {
        const { status } = result.transaction
        if (status === 'APPROVED') {
          onPagoAprobado()
        } else {
          alert(`El pago no fue aprobado. Estado: ${status}`)
          setCargando(false)
        }
      })

      setCargando(false)

    } catch (err) {
      console.error(err)
      setError(`Hubo un error: ${err.message || 'Intenta nuevamente.'}`)
      setCargando(false)
    }
  }

  // Seleccionar cuál usar según el entorno
  const procesarPago = ES_LOCALHOST ? procesarPagoSimulado : procesarPagoWompi

  return (
    <>
      {/* ====== MODAL DE SIMULACIÓN DE PAGO (solo localhost) ====== */}
      {mostrarModalSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
            <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-4">
              <FlaskConical className="w-8 h-8 text-yellow-600" />
            </div>
            <h2 className="font-display font-bold text-xl text-primary mb-1">Modo Simulación</h2>
            <p className="text-sm text-text-secondary mb-2">
              Estás en <span className="font-semibold text-yellow-600">localhost</span>. El pedido ya fue creado y el stock descontado.
            </p>
            <p className="text-sm text-text-muted mb-6">
              ¿Cómo quieres simular el resultado del pago?
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => { setMostrarModalSim(false); onPagoAprobado() }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors"
              >
                <CheckCircle className="w-5 h-5" />
                Simular Pago Aprobado
              </button>
              <button
                onClick={() => { setMostrarModalSim(false); setCargando(false) }}
                className="w-full flex items-center justify-center gap-2 py-3 border border-error/30 text-error hover:bg-error/5 rounded-xl font-semibold transition-colors"
              >
                <XCircle className="w-5 h-5" />
                Simular Pago Rechazado
              </button>
            </div>
            <p className="text-xs text-text-muted mt-4">
              En producción este modal no aparecerá — se usará el Widget de Wompi real.
            </p>
          </div>
        </div>
      )}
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

              {error && (
                <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-lg text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{error}</span>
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
                    <option value="Bogota">Bogotá D.C.</option>
                    <option value="Cundinamarca">Cundinamarca</option>
                    <option value="Valle">Valle del Cauca</option>
                    {/* Agrega más según necesites */}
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
                {cargando ? 'Preparando pedido...' : (
                  <>
                    {ES_LOCALHOST
                      ? <><FlaskConical className="w-5 h-5" /> Simular Pago (Localhost)</>
                      : <><CreditCard className="w-5 h-5" /> Pagar con Wompi</>}
                  </>
                )}
              </button>
              <p className="text-xs text-center text-text-muted mt-3">
                {ES_LOCALHOST
                  ? ' Modo desarrollo: simula el pago sin Wompi. El stock sí se descuenta.'
                  : 'Serás redirigido a una pasarela segura para elegir Nequi, Bancolombia u otros medios de pago.'}
              </p>
            </div>
          </div>

        </div>
      </section>
    </>
  )
}

export default Checkout
