/**
 * PÁGINA: El Catálogo (La Vitrina)
 * Página principal de visualización de productos. 
 * Realiza la carga de jeans, aplicación de filtros (tipo, talla, color) 
 * y el cálculo de precios finales según promociones vigentes.
 */
import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, Search } from 'lucide-react'
import { obtenerProductos } from '../services/productosService'
import { filtrarPromocionesVigentes, calcularPrecioFinal } from '../services/promocionesService'
import { useSEO } from '../hooks/useSEO'

// Opciones de filtros (basados en tus productos)
const CATEGORIAS = ['cargo', 'slim', 'mom', 'recto']
const TALLAS = ['28', '30', '32', '34', '36']
const COLORES = ['azul', 'negro', 'gris']
const GENEROS = ['hombre', 'mujer']

function Catalogo() {
  // SEO: Título y descripción para el catálogo
  useSEO({
    titulo: 'Catálogo de Jeans',
    descripcion: 'Explora nuestra colección completa de jeans en Colombia. Estilos baggy, slim, cargo, mom y más. Envíos a todo el país.'
  })

  const [productos, setProductos] = useState([])
  const [promociones, setPromociones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  // Leer el término de búsqueda desde la URL (/catalogo?busqueda=jean)
  const [searchParams] = useSearchParams()
  const terminoBusqueda = searchParams.get('busqueda') || ''

  // Filtros
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('')
  const [tallaSeleccionada, setTallaSeleccionada] = useState('')
  const [colorSeleccionado, setColorSeleccionado] = useState('')
  const [generoSeleccionado, setGeneroSeleccionado] = useState(searchParams.get('genero') || '')
  const [filtrosMovilAbiertos, setFiltrosMovilAbiertos] = useState(false)

  // Sincronizar el parámetro "genero" de la URL si el usuario navega desde el Navbar
  useEffect(() => {
    const generoUrl = searchParams.get('genero')
    if (generoUrl !== null) {
      setGeneroSeleccionado(generoUrl)
    } else if (!searchParams.has('genero') && generoSeleccionado && !terminoBusqueda) {
       // Opcional, pero dejémoslo simple
    }
  }, [searchParams])

  /**
   * BLOQUE: Carga de Información
   * Obtiene los productos y las promociones de forma simultánea.
   * Se re-ejecuta cada vez que el término de búsqueda en la URL cambia.
   */
  useEffect(() => {
    setCargando(true)
    setError(null)
    async function cargarProductos() {
      try {
        const [dataProductos, dataPromos] = await Promise.all([
          obtenerProductos(terminoBusqueda),
          filtrarPromocionesVigentes()
        ])
        setProductos(dataProductos)
        setPromociones(dataPromos)
      } catch (err) {
        setError(err.message)
      } finally {
        setCargando(false)
      }
    }
    cargarProductos()
  }, [terminoBusqueda])

  // BLOQUE: Filtrado
  // Determina qué jeans visualizar basándose en los filtros seleccionados.
  const productosFiltrados = productos.filter((p) => {
    // 1. Filtros principales del producto
    if (categoriaSeleccionada && p.categoria !== categoriaSeleccionada) return false
    if (generoSeleccionado && p.genero !== generoSeleccionado) return false

    // 2. Filtros de las variantes (talla y color)
    if (tallaSeleccionada) {
      // Verifica si alguna variante del producto tiene la talla seleccionada
      const tieneTalla = p.variantes?.some(v => String(v.talla) === String(tallaSeleccionada))
      if (!tieneTalla) return false
    }

    if (colorSeleccionado) {
      // Verifica si alguna variante del producto tiene el color seleccionado
      const tieneColor = p.variantes?.some(v => v.color?.toLowerCase() === colorSeleccionado.toLowerCase())
      if (!tieneColor) return false
    }

    return true
  })

  const limpiarFiltros = () => {
    setCategoriaSeleccionada('')
    setTallaSeleccionada('')
    setColorSeleccionado('')
    setGeneroSeleccionado('')
    setSearchParams({}) // Limpia también la URL
  }

  const hayFiltrosActivos = categoriaSeleccionada || tallaSeleccionada || colorSeleccionado || generoSeleccionado

  // Componente del sidebar de filtros
  const FiltrosSidebar = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-text-primary">Filtrar por:</h2>
        {hayFiltrosActivos && (
          <button onClick={limpiarFiltros}
            className="text-xs text-primary hover:underline">
            Limpiar
          </button>
        )}
      </div>

      {/* Tipo de pantalón */}
      <div>
        <h3 className="font-semibold text-sm text-text-primary mb-3">Tipo de pantalón</h3>
        <div className="space-y-2">
          {CATEGORIAS.map((cat) => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="categoria"
                checked={categoriaSeleccionada === cat}
                onChange={() => setCategoriaSeleccionada(categoriaSeleccionada === cat ? '' : cat)}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span className="text-sm text-text-secondary capitalize group-hover:text-primary transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Tallas */}
      <div className="border-t border-border pt-4">
        <h3 className="font-semibold text-sm text-text-primary mb-3">Tallas</h3>
        <div className="space-y-2">
          {TALLAS.map((talla) => (
            <label key={talla} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="talla"
                checked={tallaSeleccionada === talla}
                onChange={() => setTallaSeleccionada(tallaSeleccionada === talla ? '' : talla)}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span className="text-sm text-text-secondary group-hover:text-primary transition-colors">
                {talla}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Colores */}
      <div className="border-t border-border pt-4">
        <h3 className="font-semibold text-sm text-text-primary mb-3">Colores</h3>
        <div className="space-y-2">
          {COLORES.map((color) => (
            <label key={color} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="color"
                checked={colorSeleccionado === color}
                onChange={() => setColorSeleccionado(colorSeleccionado === color ? '' : color)}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span className="text-sm text-text-secondary capitalize group-hover:text-primary transition-colors">
                {color}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Género */}
      <div className="border-t border-border pt-4">
        <h3 className="font-semibold text-sm text-text-primary mb-3">Género</h3>
        <div className="space-y-2">
          {GENEROS.map((genero) => (
            <label key={genero} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="genero"
                checked={generoSeleccionado === genero}
                onChange={() => setGeneroSeleccionado(generoSeleccionado === genero ? '' : genero)}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span className="text-sm text-text-secondary capitalize group-hover:text-primary transition-colors">
                {genero === 'hombre' ? 'Masculino' : 'Femenino'}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )

  // Estado: Cargando
  if (cargando) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="rounded-xl overflow-hidden border border-border">
              <div className="aspect-square animate-shimmer"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 w-3/4 rounded animate-shimmer"></div>
                <div className="h-4 w-1/2 rounded animate-shimmer"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  // Estado: Error
  if (error) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-error/10 border border-error/30 text-error rounded-lg p-4">
          Error al cargar productos: {error}
        </div>
      </section>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">

      {/* Encabezado de resultados de búsqueda */}
      {terminoBusqueda && (
        <div className="mb-6 flex items-center gap-3">
          <Search className="w-5 h-5 text-primary shrink-0" />
          <div>
            <p className="text-sm text-text-muted">
              Resultados para:
            </p>
            <h1 className="font-display font-bold text-xl text-text-primary">
              &ldquo;{terminoBusqueda}&rdquo;
            </h1>
          </div>
          {productos.length > 0 && (
            <span className="ml-auto text-sm text-text-muted bg-surface px-3 py-1 rounded-full border border-border">
              {productos.length} {productos.length === 1 ? 'producto encontrado' : 'productos encontrados'}
            </span>
          )}
        </div>
      )}

      {/* Botón filtros en móvil */}
      <button
        onClick={() => setFiltrosMovilAbiertos(true)}
        className="lg:hidden flex items-center gap-2 mb-4 px-4 py-2 border border-border
                   rounded-lg text-sm text-text-primary hover:bg-surface transition-colors"
      >
        <SlidersHorizontal className="w-4 h-4" />
        Filtros
      </button>

      <div className="flex gap-8">
        {/* Sidebar filtros — escritorio */}
        <aside className="hidden lg:block w-52 shrink-0">
          <FiltrosSidebar />
        </aside>

        {/* Overlay filtros — móvil */}
        {filtrosMovilAbiertos && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setFiltrosMovilAbiertos(false)}></div>
            <div className="absolute left-0 top-0 bottom-0 w-72 bg-white p-6 overflow-y-auto animate-slide-down">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-display font-bold text-lg">Filtros</h2>
                <button onClick={() => setFiltrosMovilAbiertos(false)}>
                  <X className="w-5 h-5 text-text-primary" />
                </button>
              </div>
              <FiltrosSidebar />
            </div>
          </div>
        )}

        {/* Grid de productos */}
        <div className="flex-1">
          {productosFiltrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white border border-border rounded-2xl shadow-sm">
              <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-6">
                <Search className="w-10 h-10 text-primary opacity-60" />
              </div>

              <h3 className="font-display font-bold text-2xl text-text-primary mb-2">
                {terminoBusqueda ? `Sin resultados para "${terminoBusqueda}"` : 'No encontramos lo que buscas'}
              </h3>

              <p className="text-text-secondary max-w-md mb-8">
                {terminoBusqueda
                  ? 'Intenta buscando con palabras más generales o revisa los filtros que tienes aplicados actualmente.'
                  : 'Prueba ajustando los filtros seleccionados o limpiándolos para ver todo nuestro catálogo.'}
              </p>

              <button
                onClick={limpiarFiltros}
                className="px-6 py-3 text-white font-semibold rounded-full transition-colors shadow-md hover:shadow-lg flex items-center gap-2"
                style={{ backgroundColor: '#D4AF37' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#FDE047'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#D4AF37'}
              >
                <X className="w-4 h-4 text-[#0F1A2E]" />
                <span style={{ color: '#0F1A2E' }}>Limpiar todos los filtros</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {productosFiltrados.map((producto, index) => (
                /**
                 * Por cada pantalón, calculamos si tiene alguna oferta activa.
                 * Si la tiene, pintamos el precio tachado y el descuento.
                 */
                <Link
                  to={`/producto/${producto.id}`}
                  key={producto.id}
                  className="group rounded-xl overflow-hidden border border-border bg-white
                             hover:shadow-lg hover:-translate-y-1 transition-all duration-300
                             animate-fade-in"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  {(() => {
                    const { precioFinal, descuento, precioAnterior } = calcularPrecioFinal(producto, promociones)

                    return (
                      <>
                        {/* Imagen */}
                        <div className="relative aspect-square overflow-hidden bg-surface">
                          <img
                            src={producto.imagen}
                            alt={producto.nombre}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3 left-3 flex flex-col gap-2">
                            {producto.nuevo && (
                              <span className="bg-accent text-white text-[10px] uppercase tracking-tighter font-bold
                                               px-3 py-1 rounded-full shadow-md">
                                Nuevo
                              </span>
                            )}
                            {descuento > 0 && (
                              <span className="bg-primary text-white text-[10px] uppercase font-bold
                                               px-3 py-1 rounded-full shadow-md">
                                -{descuento}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Info */}
                        <div className="p-4">
                          <p className="text-xs text-text-muted uppercase tracking-wider mb-1">
                            {producto.categoria}
                          </p>
                          <h3 className="font-display font-semibold text-text-primary group-hover:text-primary
                                         transition-colors duration-200 line-clamp-1">
                            {producto.nombre}
                          </h3>
                          <div className="mt-2 flex flex-col">
                            {precioAnterior && (
                              <span className="text-text-muted text-xs line-through">
                                $ {precioAnterior.toLocaleString('es-CO')}
                              </span>
                            )}
                            <p className="text-primary font-bold text-lg leading-none">
                              $ {precioFinal.toLocaleString('es-CO')}
                              <span className="text-text-muted font-normal text-sm ml-1">COP</span>
                            </p>
                          </div>
                        </div>
                      </>
                    )
                  })()}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Catalogo
