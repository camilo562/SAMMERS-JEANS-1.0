/**
 * PÁGINA: Detalle de Producto
 * Se encarga de mostrar la ficha técnica de un jean específico.
 * Recupera la información del producto, verifica stock por talla y color,
 * gestiona la adición de artículos al carrito de compras, y muestra
 * la sección de reseñas donde los usuarios pueden leer y dejar opiniones.
 */
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, ChevronRight, Star, Send, Trash2, MessageSquare, LogIn } from 'lucide-react'
import { obtenerProductoPorId } from '../services/productosService'
import { filtrarPromocionesVigentes, calcularPrecioFinal } from '../services/promocionesService'
import {
  obtenerResenasPorProducto,
  obtenerMiResena,
  crearResena,
  eliminarResena,
  verificarCompraProducto
} from '../services/resenasService'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'

// ─── Subcomponente: Visualizador de estrellas ───────────────────────────────
/**
 * Muestra estrellas rellenas o vacías según la calificación.
 * Es reutilizable: se usa en las tarjetas de reseña y en el formulario.
 * 
 * @param {number} valor - Número entre 1 y 5
 * @param {function} [onClick] - Si se pasa, las estrellas son interactivas
 * @param {number} [hover] - Estrella sobre la que está el cursor (modo interactivo)
 * @param {function} [onHover] - Callback para el hover interactivo
 */
function Estrellas({ valor, onClick, hover, onHover, size = 'md' }) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-6 h-6' }
  return (
    <div className={`flex gap-0.5 ${onClick ? 'cursor-pointer' : ''}`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const activa = hover ? n <= hover : n <= valor
        return (
          <Star
            key={n}
            className={`${sizes[size]} transition-colors duration-150
              ${activa ? 'fill-accent text-accent' : 'fill-transparent text-border'}`}
            onClick={() => onClick?.(n)}
            onMouseEnter={() => onHover?.(n)}
            onMouseLeave={() => onHover?.(0)}
          />
        )
      })}
    </div>
  )
}

// ─── Subcomponente: Tarjeta de una reseña ───────────────────────────────────
function TarjetaResena({ resena, esPropia, onEliminar }) {
  const nombreAutor = resena.perfiles
    ? `${resena.perfiles.nombre || ''} ${resena.perfiles.apellido || ''}`.trim()
    : 'Usuario'

  const fecha = new Date(resena.fecha).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric'
  })

  return (
    <div className={`relative p-5 rounded-xl border transition-all animate-fade-in
      ${esPropia ? 'bg-primary/5 border-primary/20' : 'bg-white border-border'}`}
    >
      {/* Encabezado: autor, fecha y estrellas */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          {/* Avatar con inicial */}
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary uppercase">
              {nombreAutor.charAt(0) || 'U'}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary leading-none">
              {nombreAutor}
              {esPropia && (
                <span className="ml-2 text-[10px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                  Tu reseña
                </span>
              )}
            </p>
            <p className="text-xs text-text-muted mt-0.5">{fecha}</p>
          </div>
        </div>

        {/* Estrellas + botón eliminar (solo para la reseña propia) */}
        <div className="flex items-center gap-2 shrink-0">
          <Estrellas valor={resena.calificacion} size="sm" />
          {esPropia && (
            <button
              onClick={() => onEliminar(resena.id)}
              className="p-1.5 rounded-lg text-text-muted hover:text-error hover:bg-error/5 transition-colors"
              title="Eliminar mi reseña"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Comentario */}
      {resena.comentario && (
        <p className="text-sm text-text-secondary leading-relaxed">
          {resena.comentario}
        </p>
      )}
    </div>
  )
}

// ─── Subcomponente: Sección completa de Reseñas ─────────────────────────────
/**
 * Muestra el resumen de calificación, lista de reseñas existentes
 * y el formulario para que el usuario autenticado deje la suya.
 */
function SeccionResenas({ productoId, calificacion, totalResenas }) {
  const { usuario } = useAuth()
  const navigate = useNavigate()

  const [resenas, setResenas] = useState([])
  const [miResena, setMiResena] = useState(null)
  const [cargando, setCargando] = useState(true)
  // Indica si el usuario autenticado ha comprado este producto
  const [compro, setCompro] = useState(false)

  // Estado del formulario de nueva reseña
  const [calificacionForm, setCalificacionForm] = useState(0)
  const [hoverCalif, setHoverCalif] = useState(0)
  const [comentarioForm, setComentarioForm] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [errorForm, setErrorForm] = useState(null)

  // Carga inicial: reseñas, reseña propia y verificación de compra
  useEffect(() => {
    async function cargar() {
      try {
        setCargando(true)
        // Ejecutar en paralelo para mayor velocidad
        const [data, yaCompro] = await Promise.all([
          obtenerResenasPorProducto(productoId),
          usuario ? verificarCompraProducto(productoId, usuario.id) : Promise.resolve(false)
        ])
        setResenas(data)
        setCompro(yaCompro)
        // Si el usuario está logueado, buscamos si ya dejó una reseña
        if (usuario) {
          const propia = data.find(r => r.usuario_id === usuario.id) || null
          setMiResena(propia)
        }
      } catch (e) {
        console.error('Error cargando reseñas:', e)
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [productoId, usuario])

  const handleEnviarResena = async (e) => {
    e.preventDefault()
    if (calificacionForm === 0) {
      setErrorForm('Debes seleccionar al menos una estrella.')
      return
    }
    setErrorForm(null)
    setEnviando(true)
    try {
      const nueva = await crearResena({
        producto_id: productoId,
        usuario_id: usuario.id,
        calificacion: calificacionForm,
        comentario: comentarioForm.trim() || null
      })
      // Añadir el perfil del usuario a la nueva reseña para mostrarla inmediatamente
      const resenaConPerfil = {
        ...nueva,
        perfiles: null // Se actualizará en el próximo render completo
      }
      setResenas(prev => [resenaConPerfil, ...prev])
      setMiResena(nueva)
      setCalificacionForm(0)
      setComentarioForm('')
    } catch (err) {
      setErrorForm(err.message || 'No se pudo guardar tu reseña. Intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  const handleEliminarResena = async (resenaId) => {
    if (!confirm('¿Seguro que quieres eliminar tu reseña?')) return
    try {
      await eliminarResena(resenaId)
      setResenas(prev => prev.filter(r => r.id !== resenaId))
      setMiResena(null)
    } catch (err) {
      console.error('Error eliminando reseña:', err)
    }
  }

  // Calificación promedio para la barra de distribución
  const promedioMostrar = Number(calificacion) || 0

  return (
    <section className="mt-16 border-t border-border pt-12">
      <h2 className="font-display font-bold text-2xl text-primary mb-8 flex items-center gap-3">
        <MessageSquare className="w-6 h-6" />
        Reseñas del producto
      </h2>

      {/* ── Resumen de calificación ── */}
      <div className="flex items-center gap-8 mb-10 p-6 bg-white rounded-2xl border border-border shadow-sm">
        <div className="text-center shrink-0">
          <p className="font-display font-bold text-5xl text-primary leading-none">
            {promedioMostrar > 0 ? promedioMostrar.toFixed(1) : '—'}
          </p>
          <Estrellas valor={promedioMostrar} size="md" />
          <p className="text-xs text-text-muted mt-2">
            {totalResenas} {totalResenas === 1 ? 'reseña' : 'reseñas'}
          </p>
        </div>

        {/* Barra de distribución por estrella */}
        <div className="flex-1 space-y-1.5">
          {[5, 4, 3, 2, 1].map(n => {
            const count = resenas.filter(r => r.calificacion === n).length
            const pct = resenas.length > 0 ? (count / resenas.length) * 100 : 0
            return (
              <div key={n} className="flex items-center gap-2 text-xs text-text-muted">
                <span className="w-3 text-right">{n}</span>
                <Star className="w-3 h-3 fill-accent text-accent shrink-0" />
                <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-4 text-right">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Formulario para nueva reseña ── */}
      {/* Regla: solo se muestra si el usuario autenticado compró el producto */}
      {!usuario ? (
        // Usuario no autenticado: invitación a iniciar sesión
        <div className="mb-8 p-5 bg-surface rounded-xl border border-border flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <LogIn className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-text-primary">¿Quieres dejar una reseña?</p>
            <p className="text-xs text-text-muted mt-0.5">
              Inicia sesión para compartir tu opinión sobre este jean.
            </p>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-light transition-colors shrink-0"
          >
            Iniciar Sesión
          </button>
        </div>
      ) : miResena ? (
        // El usuario ya tiene una reseña registrada
        <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700 flex items-center gap-2">
          <Star className="w-4 h-4 fill-green-600 text-green-600 shrink-0" />
          Ya dejaste tu reseña para este jean. Aparece destacada abajo.
        </div>
      ) : compro ? (

        // Formulario de nueva reseña
        <form
          onSubmit={handleEnviarResena}
          className="mb-10 p-6 bg-white rounded-2xl border border-border shadow-sm"
        >
          <h3 className="font-display font-semibold text-text-primary mb-5">
            Deja tu opinión
          </h3>

          {/* Selector de estrellas */}
          <div className="mb-5">
            <p className="text-sm font-medium text-text-secondary mb-2">
              Calificación <span className="text-error">*</span>
            </p>
            <div className="flex items-center gap-3">
              <Estrellas
                valor={calificacionForm}
                hover={hoverCalif}
                onClick={setCalificacionForm}
                onHover={setHoverCalif}
                size="lg"
              />
              {calificacionForm > 0 && (
                <span className="text-sm text-text-secondary">
                  {['', 'Muy malo', 'Malo', 'Regular', 'Bueno', 'Excelente'][calificacionForm]}
                </span>
              )}
            </div>
          </div>

          {/* Comentario */}
          <div className="mb-5">
            <label className="text-sm font-medium text-text-secondary block mb-2">
              Comentario <span className="text-text-muted">(opcional)</span>
            </label>
            <textarea
              value={comentarioForm}
              onChange={(e) => setComentarioForm(e.target.value)}
              placeholder="¿Qué te pareció el jean? ¿Cómo quedó la talla?"
              rows={3}
              maxLength={500}
              className="w-full px-4 py-3 border border-border rounded-xl text-sm resize-none
                         focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30
                         transition-all bg-surface text-text-primary placeholder:text-text-muted"
            />
            <p className="text-xs text-text-muted text-right mt-1">
              {comentarioForm.length}/500
            </p>
          </div>

          {/* Error del formulario */}
          {errorForm && (
            <p className="text-xs text-error mb-4 bg-error/5 border border-error/20 px-3 py-2 rounded-lg">
              {errorForm}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando || calificacionForm === 0}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl
                       font-semibold text-sm hover:bg-primary-light transition-colors
                       disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            <Send className="w-4 h-4" />
            {enviando ? 'Enviando...' : 'Publicar reseña'}
          </button>
        </form>
      ) : null}

      {/* ── Lista de reseñas ── */}
      {cargando ? (
        // Skeleton loader
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-5 rounded-xl border border-border bg-white animate-pulse space-y-3">
              <div className="flex gap-3 items-center">
                <div className="w-9 h-9 rounded-full bg-surface" />
                <div className="space-y-1.5">
                  <div className="h-3 w-24 rounded bg-surface" />
                  <div className="h-2.5 w-16 rounded bg-surface" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-surface" />
              <div className="h-3 w-3/4 rounded bg-surface" />
            </div>
          ))}
        </div>
      ) : resenas.length === 0 ? (
        <div className="py-14 text-center">
          <MessageSquare className="w-10 h-10 text-border mx-auto mb-3" />
          <p className="font-display font-semibold text-text-primary">Aún no hay reseñas</p>
          <p className="text-sm text-text-muted mt-1">
            {usuario
              ? '¡Sé el primero en opinar sobre este jean!'
              : 'Inicia sesión para dejar la primera reseña.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {resenas.map(resena => (
            <TarjetaResena
              key={resena.id}
              resena={resena}
              esPropia={usuario && resena.usuario_id === usuario.id}
              onEliminar={handleEliminarResena}
            />
          ))}
        </div>
      )}
    </section>
  )
}

// ─── Componente principal ────────────────────────────────────────────────────
function DetalleProducto() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { agregarAlCarrito } = useCarrito()

  const [producto, setProducto] = useState(null)
  const [promociones, setPromociones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  /**
   * SEO DINÁMICO: el título cambia según el producto cargado.
   * Una vez que el producto existe, el nombre del jean se convierte en el título.
   * Ejemplo: "Jean Baggy Azul | SAMMERS-JEANS"
   */
  useSEO({
    titulo: producto?.nombre || 'Detalle de Producto',
    descripcion: producto
      ? `Compra ${producto.nombre} — Jean ${producto.categoria} para ${producto.genero} en SAMMERS-JEANS. Envíos a todo Colombia.`
      : undefined
  })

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
            {/* Calificación resumen junto al nombre */}
            {producto.resenas > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <Estrellas valor={Number(producto.calificacion)} size="sm" />
                <span className="text-xs text-text-muted">
                  {Number(producto.calificacion).toFixed(1)} · {producto.resenas} {producto.resenas === 1 ? 'reseña' : 'reseñas'}
                </span>
              </div>
            )}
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
                    onClick={() => { if (!agotada) { setTallaSeleccionada(talla); setCantidad(1) } }}
                    disabled={agotada}
                    className={`py-3 rounded-lg border text-sm font-medium transition-all duration-200
                      ${seleccionada
                        ? 'border-primary bg-primary text-white shadow-md'
                        : agotada
                          ? 'border-border text-text-muted bg-surface cursor-not-allowed line-through'
                          : 'border-border text-text-primary hover:border-primary hover:bg-primary/5'
                      }`}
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

          {/* Botón CTA */}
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

      {/* ── Sección de Reseñas (debajo del grid principal) ── */}
      <SeccionResenas
        productoId={id}
        calificacion={producto.calificacion}
        totalResenas={producto.resenas}
      />
    </section>
  )
}

export default DetalleProducto
