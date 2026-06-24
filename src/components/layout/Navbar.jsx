/**
 * COMPONENTE: Barra de Navegación (Navbar)
 * Diseño profesional con fondo azul marino oscuro, logo dorado,
 * navegación centrada, buscador y acciones de usuario.
 * Inspirado en el diseño premium de la imagen de referencia.
 */
import { Search, ShoppingCart, LogOut, User, Menu, X, LayoutDashboard } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cerrarSesion } from '../../services/authService'
import { useCarrito } from '../../context/CarritoContext'

const NAV_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Hombres', to: '/catalogo?genero=hombre' },
  { label: 'Mujeres', to: '/catalogo?genero=mujer' },
  { label: 'Acerca de', to: '/sobre-nosotros' },
]

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const [busquedaAbierta, setBusquedaAbierta] = useState(false)
  const { usuario, perfil } = useAuth()
  const { totalItems } = useCarrito()
  const navigate = useNavigate()
  const location = useLocation()
  const inputRef = useRef(null)

  // Cierra el menú móvil al cambiar de ruta
  useEffect(() => {
    setMenuAbierto(false)
    setBusquedaAbierta(false)
  }, [location.pathname])

  // Foca el input al abrir búsqueda móvil
  useEffect(() => {
    if (busquedaAbierta && inputRef.current) {
      inputRef.current.focus()
    }
  }, [busquedaAbierta])

  const handleLogout = async () => {
    try {
      await cerrarSesion()
      navigate('/login')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  const handleBusqueda = (e) => {
    e.preventDefault()
    if (busqueda.trim()) {
      navigate(`/catalogo?busqueda=${encodeURIComponent(busqueda.trim())}`)
      setBusqueda('')
    }
  }

  const esRutaActiva = (to) => {
    if (to === '/') return location.pathname === '/'
    
    const [path, query] = to.split('?')
    
    // Si no estamos en la ruta principal, no está activa
    if (!location.pathname.startsWith(path)) return false
    
    // Si el link tiene query (ej: ?genero=hombre), verificar que la URL actual lo tenga
    if (query) {
      return location.search.includes(query)
    }
    
    return true
  }

  return (
    <nav className="sticky top-0 z-50" style={{ background: 'linear-gradient(90deg, #0F1A2E 0%, #1B2A4A 60%, #1a2a3e 100%)' }}>
      {/* Línea decorativa superior dorada */}
      <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-24 gap-8">

          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
              style={{ backgroundColor: '#D4AF37' }}
            >
              <span className="font-display font-black text-lg" style={{ color: '#0F1A2E' }}>SJ</span>
            </div>
            <span className="font-display font-black text-white text-lg tracking-wider hidden sm:block uppercase">
              SAMMERS-JEANS
            </span>
          </Link>

          {/* ── Links de navegación (escritorio) ── */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="relative px-3 lg:px-4 py-2 text-sm lg:text-base font-semibold transition-all duration-200 rounded-md group whitespace-nowrap"
                style={{ color: esRutaActiva(to) ? '#D4AF37' : 'white' }}
              >
                <span className="relative z-10">{label}</span>
                {/* Subrayado animado */}
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 transition-all duration-300"
                  style={{
                    background: '#D4AF37',
                    width: esRutaActiva(to) ? '60%' : '0%',
                  }}
                />
                {/* Hover effect */}
                <span className="absolute inset-0 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  style={{ background: 'rgba(212,175,55,0.08)' }} />
              </Link>
            ))}
          </div>

          {/* ── Acciones (buscador + carrito + usuario) ── */}
          <div className="flex items-center gap-2 shrink-0">

            {/* Buscador escritorio */}
            <form onSubmit={handleBusqueda} className="hidden md:flex items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="pl-5 pr-11 py-2 text-sm rounded-full transition-all duration-300 focus:outline-none focus:ring-2"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white',
                    width: '200px',
                    '--tw-ring-color': 'rgba(212,175,55,0.5)',
                  }}
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#D4AF37'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Icono búsqueda móvil */}
            <button
              onClick={() => setBusquedaAbierta(!busquedaAbierta)}
              className="md:hidden p-2 rounded-lg transition-all duration-200"
              style={{ color: 'rgba(255,255,255,0.8)' }}
              onMouseEnter={e => e.currentTarget.style.color = '#D4AF37'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
              aria-label="Buscar"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Carrito */}
            <Link
              to="/carrito"
              className="relative p-2 rounded-lg transition-all duration-200 group ml-2"
              style={{ color: '#D4AF37' }}
              onMouseEnter={e => e.currentTarget.style.color = '#FDE047'}
              onMouseLeave={e => e.currentTarget.style.color = '#D4AF37'}
              aria-label="Carrito de compras"
            >
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold rounded-full"
                  style={{ background: '#D4AF37', color: '#0F1A2E' }}
                >
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* Usuario / Sesión */}
            {usuario ? (
              <div className="hidden sm:flex items-center gap-1 border-l ml-1 pl-2" style={{ borderColor: 'rgba(255,255,255,0.15)' }}>
                {(perfil?.rol === 'admin' || perfil?.nombre?.toLowerCase() === 'admin') && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200"
                    style={{ color: '#D4AF37', border: '1px solid rgba(212,175,55,0.3)', background: 'rgba(212,175,55,0.1)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(212,175,55,0.2)' }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(212,175,55,0.1)' }}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/perfil"
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-200 group"
                  style={{ color: 'rgba(255,255,255,0.85)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#D4AF37'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.85)'}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold uppercase"
                    style={{ background: 'rgba(212,175,55,0.2)', color: '#D4AF37', border: '1px solid rgba(212,175,55,0.4)' }}
                  >
                    {perfil?.nombre?.charAt(0) || <User className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-sm font-medium capitalize hidden lg:block">
                    {perfil?.nombre?.split(' ')[0] || 'Usuario'}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg transition-all duration-200"
                  style={{ color: 'rgba(255,255,255,0.6)' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:flex items-center gap-2 ml-3 border-l pl-5 text-sm font-semibold transition-all duration-200"
                style={{ color: '#D4AF37', borderColor: 'rgba(255,255,255,0.15)' }}
                onMouseEnter={e => e.currentTarget.style.color = '#FDE047'}
                onMouseLeave={e => e.currentTarget.style.color = '#D4AF37'}
              >
                <LogOut className="w-5 h-5 rotate-180" />
                Ingresar
              </Link>
            )}

            {/* Ícono usuario móvil */}
            <Link
              to={usuario ? '/perfil' : '/login'}
              className="sm:hidden p-2 rounded-lg transition-all duration-200"
              style={{ color: 'rgba(255,255,255,0.8)' }}
              aria-label="Perfil"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Hamburguesa móvil */}
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="md:hidden p-2 rounded-lg transition-all duration-200"
              style={{ color: 'rgba(255,255,255,0.8)' }}
              aria-label="Menú"
            >
              {menuAbierto
                ? <X className="w-5 h-5" />
                : <Menu className="w-5 h-5" />
              }
            </button>
          </div>
        </div>

        {/* ── Buscador móvil expandido ── */}
        {busquedaAbierta && (
          <div className="md:hidden pb-3 animate-slide-down">
            <form onSubmit={handleBusqueda} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(255,255,255,0.5)' }} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Buscar productos..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full focus:outline-none focus:ring-2"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: 'white',
                }}
              />
            </form>
          </div>
        )}
      </div>

      {/* ── Menú desplegable móvil ── */}
      {menuAbierto && (
        <div
          className="md:hidden animate-slide-down border-t"
          style={{ background: 'rgba(15,26,46,0.98)', backdropFilter: 'blur(12px)', borderColor: 'rgba(255,255,255,0.08)' }}
        >
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {/* Usuario logueado info */}
            {usuario && (
              <div
                className="flex items-center gap-3 px-4 py-3 rounded-xl mb-2"
                style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.15)' }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold uppercase shrink-0"
                  style={{ background: 'rgba(212,175,55,0.2)', color: '#D4AF37' }}
                >
                  {perfil?.nombre?.charAt(0) || <User className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>Conectado como</p>
                  <p className="text-sm font-semibold capitalize" style={{ color: '#D4AF37' }}>
                    {perfil?.nombre || usuario.email}
                  </p>
                </div>
              </div>
            )}

            {/* Admin link */}
            {usuario && (perfil?.rol === 'admin' || perfil?.nombre?.toLowerCase() === 'admin') && (
              <Link
                to="/admin"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl mb-1 text-sm font-semibold transition-all duration-200"
                style={{ color: '#D4AF37', background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}
              >
                <LayoutDashboard className="w-4 h-4" />
                Panel Administrativo
              </Link>
            )}

            {/* Nav links */}
            {NAV_LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuAbierto(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  color: esRutaActiva(to) ? '#D4AF37' : 'rgba(255,255,255,0.8)',
                  background: esRutaActiva(to) ? 'rgba(212,175,55,0.08)' : 'transparent',
                }}
                onMouseEnter={e => { if (!esRutaActiva(to)) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                onMouseLeave={e => { if (!esRutaActiva(to)) e.currentTarget.style.background = 'transparent' }}
              >
                {label}
              </Link>
            ))}

            {/* Cerrar sesión / Iniciar sesión */}
            <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              {usuario ? (
                <button
                  onClick={() => { setMenuAbierto(false); handleLogout() }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
                  style={{ color: 'rgba(239,68,68,0.8)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = '#ef4444' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(239,68,68,0.8)' }}
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuAbierto(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ background: 'linear-gradient(135deg, #D4AF37, #E8D68A)', color: '#0F1A2E' }}
                >
                  <User className="w-4 h-4" />
                  Iniciar Sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Línea decorativa inferior */}
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />
    </nav>
  )
}

export default Navbar
