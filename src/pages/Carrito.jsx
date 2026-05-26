/**
 * PÁGINA: El Carrito
 * Permite la gestión de los productos seleccionados para compra. 
 * Incluye funcionalidades para ajustar cantidades, eliminar artículos 
 * y realizar la transición segura hacia el proceso de pago (Checkout).
 */
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, ShoppingBag, CheckSquare, Square, X, LogIn, UserPlus } from 'lucide-react'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'

function Carrito() {
  // SEO: Título de la página del carrito
  useSEO({
    titulo: 'Mi Carrito',
    descripcion: 'Revisa los productos que has seleccionado y continua con tu compra en SAMMERS-JEANS.'
  })

  const { items, eliminarDelCarrito, actualizarCantidad, totalItems } = useCarrito()
  const { usuario } = useAuth()
  const navigate = useNavigate()

  // Estado para los items seleccionados para comprar
  const [seleccionados, setSeleccionados] = useState([])
  const [mostrarModalLogin, setMostrarModalLogin] = useState(false)

  // Selecciona automáticamente todos los artículos al cargar el carrito por primera vez.
  useEffect(() => {
    setSeleccionados(items.map(item => `${item.id}-${item.talla}`))
  }, [items.length])

  const toggleSeleccion = (clave) => {
    setSeleccionados(prev =>
      prev.includes(clave)
        ? prev.filter(c => c !== clave)
        : [...prev, clave]
    )
  }

  // Filtrar los items que el usuario realmente va a pagar
  const itemsAComprar = items.filter(item => seleccionados.includes(`${item.id}-${item.talla}`))
  const totalItemsAComprar = itemsAComprar.reduce((acc, i) => acc + i.cantidad, 0)
  const totalPrecioAComprar = itemsAComprar.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0)

  // Vista cuando el carrito esta vacio
  if (items.length === 0) {
    return (
      <section className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="flex flex-col items-center gap-4">
          <ShoppingBag className="w-16 h-16 text-border" />
          <h1 className="font-display text-2xl font-bold text-primary">Tu carrito está vacío</h1>
          <p className="text-text-secondary text-sm">
            Agrega productos desde el catalogo para verlos aqui.
          </p>
          <Link
            to="/catalogo"
            className="mt-4 px-6 py-3 bg-primary text-white rounded-xl font-medium
                       hover:bg-primary-light transition-colors"
          >
            Ir al catalogo
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-bold text-primary mb-8">
        Mi carrito
        <span className="text-text-muted font-normal text-base ml-2">
          ({totalItems} {totalItems === 1 ? 'articulo en total' : 'articulos en total'})
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Lista de items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const claveId = `${item.id}-${item.talla}`
            const estaseleccionado = seleccionados.includes(claveId)

            return (
              <div
                key={claveId}
                className={`flex gap-4 bg-white border rounded-xl p-4 transition-all
                          ${estaseleccionado ? 'border-primary/50 shadow-md ring-1 ring-primary/20' : 'border-border shadow-sm opacity-80'}`}
              >
                {/* Checkbox de seleccion */}
                <div className="flex items-center justify-center pt-10">
                  <button
                    onClick={() => toggleSeleccion(claveId)}
                    className="text-primary hover:text-primary-light transition-colors"
                  >
                    {estaseleccionado ? (
                      <CheckSquare className="w-6 h-6" />
                    ) : (
                      <Square className="w-6 h-6 text-text-muted" />
                    )}
                  </button>
                </div>

                {/* Imagen del producto */}
                <Link to={`/producto/${item.id}`} className="shrink-0">
                  <div className="w-24 h-28 rounded-lg overflow-hidden bg-surface border border-border">
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                {/* Informacion del item */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-text-muted uppercase tracking-wider mb-0.5">
                      {item.categoria}
                    </p>
                    <h3 className="font-display font-semibold text-text-primary">
                      {item.nombre}
                    </h3>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-text-secondary">
                        Talla: <span className="font-medium">{item.talla}</span>
                      </span>
                      {item.color && (
                        <span className="text-xs text-text-secondary capitalize">
                          Color: <span className="font-medium">{item.color}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Controles de cantidad y precio */}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => actualizarCantidad(item.id, item.talla, item.cantidad - 1)}
                        className="w-7 h-7 rounded-lg border border-border text-text-primary
                                 hover:border-primary hover:bg-primary/5 transition-all font-bold"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{item.cantidad}</span>
                      <button
                        onClick={() => actualizarCantidad(item.id, item.talla, item.cantidad + 1)}
                        className="w-7 h-7 rounded-lg border border-border text-text-primary
                                 hover:border-primary hover:bg-primary/5 transition-all font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <p className="font-bold text-primary">
                        $ {(Number(item.precio) * item.cantidad).toLocaleString('es-CO')} COP
                      </p>
                      <button
                        onClick={() => eliminarDelCarrito(item.id, item.talla)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-error hover:bg-error/5 transition-colors"
                        title="Eliminar del carrito"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Resumen del pedido */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-border rounded-xl p-6 shadow-sm sticky top-20">
            <h2 className="font-display font-bold text-lg text-primary mb-4">
              Resumen de compra
            </h2>

            {itemsAComprar.length === 0 ? (
              <p className="text-sm text-text-muted mb-4 border-b border-border pb-4">
                No has seleccionado ningún producto para comprar.
              </p>
            ) : (
              <div className="space-y-2 border-b border-border pb-4 mb-4">
                {itemsAComprar.map(item => (
                  <div key={`${item.id}-${item.talla}-resumen`} className="flex justify-between text-sm">
                    <span className="text-text-secondary">
                      {item.nombre} x{item.cantidad}
                    </span>
                    <span className="font-medium text-text-primary">
                      $ {(Number(item.precio) * item.cantidad).toLocaleString('es-CO')}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Total general */}
            <div className="flex justify-between items-center mb-6">
              <span className="font-semibold text-text-primary">
                Total a Pagar {totalItemsAComprar > 0 && `(${totalItemsAComprar})`}
              </span>
              <span className="font-bold text-xl text-primary">
                $ {totalPrecioAComprar.toLocaleString('es-CO')} COP
              </span>
            </div>

            {/* Transición al Checkout: Requiere autenticación previa del usuario */}
            <button
              onClick={() => {
                if (!usuario) {
                  setMostrarModalLogin(true)
                  return
                }
                navigate('/checkout', { state: { itemsAComprar } })
              }}
              disabled={itemsAComprar.length === 0}
              className={`block w-full text-center py-3 rounded-xl font-display font-semibold transition-colors shadow-md
                         ${itemsAComprar.length > 0
                  ? 'bg-primary text-white hover:bg-primary-light'
                  : 'bg-surface text-text-muted cursor-not-allowed pointer-events-none'}`}
            >
              Continuar compra
            </button>

            <Link
              to="/catalogo"
              className="block w-full text-center mt-3 py-2 text-sm text-text-secondary
                         hover:text-primary transition-colors"
            >
              Seguir comprando
            </Link>
          </div>
        </div>

      </div>

      {/* Modal para usuarios no registrados */}
      {mostrarModalLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md relative overflow-hidden animate-slide-up">
            <button
              onClick={() => setMostrarModalLogin(false)}
              className="absolute top-4 right-4 p-1 text-text-muted hover:text-text-primary hover:bg-surface rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-display font-bold text-2xl text-primary mb-2">
                ¡Registrate para poder asegurar un compra segura!
              </h3>
              <p className="text-text-secondary text-sm mb-8">
                Para garantizar la seguridad de tu compra y hacerle un correcto seguimiento a tu pedido, necesitamos que inicies sesión o te registres.
              </p>

              <div className="space-y-3">
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-light transition-colors shadow-sm"
                >
                  <LogIn className="w-5 h-5" />
                  Iniciar Sesión
                </Link>
                <Link
                  to="/registro"
                  className="flex items-center justify-center gap-2 w-full py-3 border-2 border-border text-text-primary rounded-xl font-medium hover:bg-surface transition-colors"
                >
                  <UserPlus className="w-5 h-5" />
                  Crear una Cuenta
                </Link>
              </div>

              <button
                onClick={() => setMostrarModalLogin(false)}
                className="mt-6 text-sm text-text-muted hover:text-primary transition-colors hover:underline"
              >
                Continuar explorando
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Carrito
