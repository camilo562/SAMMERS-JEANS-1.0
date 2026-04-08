/**
 * PÁGINA: Detalle de Producto
 * Se encarga de mostrar la ficha técnica de un jean específico. 
 * Recupera la información del producto, verifica stock por talla y color, 
 * y gestiona la adición de artículos al carrito de compras.
 */
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, ChevronRight } from 'lucide-react'
import { obtenerProductoPorId } from '../services/productosService'
import { filtrarPromocionesVigentes, calcularPrecioFinal } from '../services/promocionesService'
import { useCarrito } from '../context/CarritoContext'

function DetalleProducto() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { agregarAlCarrito } = useCarrito()

  const [producto, setProducto] = useState(null)
  const [promociones, setPromociones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  // Selecciones del usuario
  const [tallaSeleccionada, setTallaSeleccionada] = useState(null)
  const [cantidad, setCantidad] = useState(1)

  // Realiza la carga del producto y las promociones vigentes al montar el componente.
  useEffect(() => {
    async function cargar() {
      try {
        const [dataProducto, dataPromos] = await Promise.all([
          obtenerProductoPorId(id),
          filtrarPromocionesVigentes()
        ])
        setProducto(dataProducto)
        setPromociones(dataPromos)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [id])

  // Obtener stock de la talla seleccionada
  const stockDisponible = tallaSeleccionada
    ? producto?.variantes?.find(v => v.talla === tallaSeleccionada)?.stock ?? 0
    : null

  // Colores únicos disponibles
  const coloresUnicos = producto?.variantes
    ? [...new Set(producto.variantes.map(v => v.color))]
    : []

  // Tallas únicas disponibles
  const tallasUnicas = producto?.variantes
    ? [...new Set(producto.variantes.map(v => v.talla))].sort((a, b) => Number(a) - Number(b))
    : []

  const [agregadoExito, setAgregadoExito] = useState(false)

  // Procesa la adición del producto al carrito. 
  // Verifica la talla seleccionada y genera un feedback visual tras el clic.
  const handleAgregarAlCarrito = () => {
    if (!tallaSeleccionada || !producto) return

    const variante = producto.variantes.find(v => v.talla === tallaSeleccionada)
    const colorSeleccionado = variante ? variante.color : (coloresUnicos[0] || 'N/A')

    agregarAlCarrito(producto, tallaSeleccionada, colorSeleccionado, cantidad)

    setAgregadoExito(true)
    setTimeout(() => setAgregadoExito(false), 2000)
  }

  // ─── Estado: Cargando ─────────────────────────────────────────────────────
  if (cargando) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-[3/4] rounded-2xl animate-shimmer bg-surface" />
          <div className="space-y-6 pt-4">
            <div className="h-6 w-1/3 rounded animate-shimmer bg-surface" />
            <div className="h-10 w-2/3 rounded animate-shimmer bg-surface" />
            <div className="h-8 w-1/4 rounded animate-shimmer bg-surface" />
            <div className="h-32 rounded animate-shimmer bg-surface" />
          </div>
        </div>
      </section>
    )
  }

  // ─── Estado: Error ────────────────────────────────────────────────────────
  if (error || !producto) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="bg-error/10 border border-error/30 text-error rounded-lg p-4">
          {error || 'Producto no encontrado'}
        </div>
      </section>
    )
  }

  // ─── Producto cargado ─────────────────────────────────────────────────────
  return (
    <section className="max-w-7xl mx-auto px-4 py-10 animate-fade-in">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-text-muted mb-8">
        <Link to="/" className="hover:text-primary transition-colors">Inicio</Link>
        <ChevronRight className="w-4 h-4" />
        <Link to="/catalogo" className="hover:text-primary transition-colors">Catálogo</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-text-primary font-medium capitalize">{producto.categoria}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

        {/* ── Imagen ── */}
        <div className="relative rounded-2xl overflow-hidden bg-surface aspect-[3/4] shadow-sm border border-border">
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full h-full object-cover"
          />
          {producto.nuevo && (
            <span className="absolute top-4 left-4 bg-accent text-white text-sm font-semibold
                             px-4 py-1.5 rounded-full shadow-md">
              Nuevo
            </span>
          )}
        </div>

        {/* ── Info ── */}
        <div className="flex flex-col gap-6">

          {/* Nombre y categoría */}
          <div>
            <p className="text-xs text-text-muted uppercase tracking-widest mb-2">
              {producto.categoria} · {producto.genero}
            </p>
            <h1 className="font-display text-3xl font-bold text-primary leading-tight">
              {producto.nombre}
            </h1>
          </div>

          {/* Precio */}
          {(() => {
            const { precioFinal, descuento, precioAnterior, nombrePromo } = calcularPrecioFinal(producto, promociones)
            return (
              <div className="space-y-1">
                {precioAnterior && (
                  <div className="flex items-center gap-2">
                    <span className="text-lg text-text-muted line-through">
                      $ {precioAnterior.toLocaleString('es-CO')}
                    </span>
                    <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                      {descuento}% OFF {nombrePromo && `· ${nombrePromo}`}
                    </span>
                  </div>
                )}
                <p className="text-4xl font-bold text-text-primary">
                  $ {precioFinal.toLocaleString('es-CO')}
                  <span className="text-text-muted font-normal text-base ml-2">COP</span>
                </p>
              </div>
            )
          })()}

          {/* Descripción */}
          {producto.descripcion && (
            <p className="text-text-secondary text-sm leading-relaxed border-t border-border pt-4">
              {producto.descripcion}
            </p>
          )}

          {/* Colores */}
          {coloresUnicos.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-text-primary mb-3">
                Color: <span className="font-normal text-text-secondary capitalize">{coloresUnicos[0]}</span>
              </p>
              <div className="flex gap-2 flex-wrap">
                {coloresUnicos.map(color => (
                  <span
                    key={color}
                    className="px-4 py-1.5 border border-primary/30 rounded-full text-sm
                               capitalize text-primary bg-primary/5"
                  >
                    {color}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tallas */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm font-semibold text-text-primary">Talla</p>
              {tallaSeleccionada && stockDisponible !== null && (
                <span className={`text-xs font-medium ${stockDisponible > 5 ? 'text-success' : stockDisponible > 0 ? 'text-warning' : 'text-error'}`}>
                  {stockDisponible > 0 ? `${stockDisponible} disponibles` : 'Agotado'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {tallasUnicas.map(talla => {
                const variante = producto.variantes.find(v => v.talla === talla)
                const agotada = !variante || variante.stock === 0
                const seleccionada = tallaSeleccionada === talla

                return (
                  <button
                    key={talla}
                    onClick={() => {
                      if (!agotada) {
                        setTallaSeleccionada(talla)
                        setCantidad(1) // Resetear cantidad al cambiar de talla
                      }
                    }}
                    disabled={agotada}
                    className={`
                      py-3 rounded-lg border text-sm font-medium transition-all duration-200
                      ${seleccionada
                        ? 'border-primary bg-primary text-white shadow-md'
                        : agotada
                          ? 'border-border text-text-muted bg-surface cursor-not-allowed line-through'
                          : 'border-border text-text-primary hover:border-primary hover:bg-primary/5'
                      }
                    `}
                  >
                    {talla}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Cantidad */}
          <div>
            <p className="text-sm font-semibold text-text-primary mb-3">Cantidad</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCantidad(c => Math.max(1, c - 1))}
                className="w-9 h-9 rounded-lg border border-border text-text-primary
                           hover:border-primary hover:bg-primary/5 transition-all font-bold text-lg"
              >
                −
              </button>
              <span className="w-10 text-center font-semibold text-text-primary">{cantidad}</span>
              <button
                onClick={() => setCantidad(c => Math.min(stockDisponible ?? 1, c + 1))}
                disabled={!tallaSeleccionada}
                className="w-9 h-9 rounded-lg border border-border text-text-primary
                           hover:border-primary hover:bg-primary/5 transition-all font-bold text-lg
                           disabled:opacity-40 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>

          {/* Botones CTA */}
          <div className="flex flex-col gap-3 mt-2">
            <button
              onClick={handleAgregarAlCarrito}
              disabled={!tallaSeleccionada || agregadoExito}
              className={`w-full py-4 rounded-xl font-display font-semibold transition-colors flex items-center justify-center gap-2 text-base shadow-md
                         ${agregadoExito
                  ? 'bg-success text-white hover:bg-success'
                  : 'bg-primary text-white hover:bg-primary-light disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {agregadoExito
                ? '¡Agregado al carrito!'
                : tallaSeleccionada ? 'Agregar al carrito' : 'Selecciona una talla'
              }
            </button>
          </div>

          {!tallaSeleccionada && (
            <p className="text-xs text-text-muted text-center -mt-2">
              Debes seleccionar una talla para continuar
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default DetalleProducto
