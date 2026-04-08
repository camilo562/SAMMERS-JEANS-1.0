/**
 * COMPONENTE: Barra de Navegación (Navbar)
 * Proporciona el acceso global a las secciones principales de la tienda. 
 * Incluye el buscador, el indicador de cantidad de artículos en el carrito 
 * y el acceso al perfil de usuario o panel administrativo.
 */
import { Search, ShoppingCart, User, Menu, X, LayoutDashboard } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { cerrarSesion } from '../../services/authService'
import { useCarrito } from '../../context/CarritoContext'

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const { usuario, perfil } = useAuth()
  const { totalItems } = useCarrito()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await cerrarSesion()
      navigate('/login')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo + Nombre */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">SJ</span>
            </div>
            <span className="font-display font-bold text-primary text-lg hidden sm:block">
              SAMMERS-JEANS
            </span>
          </Link>

          {/* Buscador (escritorio) */}
          <div className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                placeholder="Buscar"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-full
                           text-sm focus:outline-none focus:border-primary focus:ring-1
                           focus:ring-primary/30 transition-all"
              />
            </div>
          </div>

          {/* Iconos */}
          <div className="flex items-center gap-2">
            {/* Buscador móvil */}
            <button className="md:hidden p-2 rounded-lg hover:bg-surface transition-colors">
              <Search className="w-5 h-5 text-text-primary" />
            </button>

            <Link to="/carrito"
              className="p-2 rounded-lg hover:bg-surface transition-colors relative">
              <ShoppingCart className="w-5 h-5 text-text-primary" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 transform translate-x-1/2 -translate-y-1/2
                                 bg-error text-white text-[10px] font-bold rounded-full
                                 h-4 min-w-[1rem] px-1 flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* Menú de Usuario */}
            <div className="hidden sm:flex items-center gap-2 border-l border-border pl-2 ml-2">
              {usuario ? (
                <>
                  {(perfil?.rol === 'admin' || perfil?.nombre?.toLowerCase() === 'admin') && (
                    <Link to="/admin" className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors border border-primary/20">
                      <LayoutDashboard className="w-4 h-4 text-primary" />
                      <span className="text-sm font-bold text-primary">Panel Administrativo</span>
                    </Link>
                  )}
                  <Link to="/perfil" className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface transition-colors group">
                    <span className="text-sm font-medium text-text-secondary capitalize group-hover:text-primary transition-colors">
                      Hola, {perfil?.nombre || 'Usuario'}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  </Link>
                </>
              ) : (
                <Link to="/login"
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface transition-colors">
                  <User className="w-5 h-5 text-text-primary" />
                  <span className="text-sm font-medium text-text-secondary">Ingresar</span>
                </Link>
              )}
            </div>

            {/* Icono de usuario en móvil */}
            <div className="sm:hidden">
              <Link to={usuario ? "/perfil" : "/login"}
                className="p-2 flex rounded-lg hover:bg-surface transition-colors">
                <User className="w-5 h-5 text-text-primary" />
              </Link>
            </div>

            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="p-2 rounded-lg hover:bg-surface transition-colors sm:hidden"
            >
              {menuAbierto
                ? <X className="w-5 h-5 text-text-primary" />
                : <Menu className="w-5 h-5 text-text-primary" />
              }
            </button>
          </div>
        </div>

        {/* Buscador móvil expandido */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Buscar"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-full
                         text-sm focus:outline-none focus:border-primary focus:ring-1
                         focus:ring-primary/30 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {menuAbierto && (
        <div className="border-t border-border bg-white animate-slide-down sm:hidden">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-2">
            {usuario && (
              <>
                {(perfil?.rol === 'admin' || perfil?.nombre?.toLowerCase() === 'admin') && (
                  <Link to="/admin" onClick={() => setMenuAbierto(false)}
                    className="px-4 py-3 mb-1 bg-primary/10 rounded-lg flex items-center gap-3 hover:bg-primary/20 transition-colors border border-primary/20">
                    <LayoutDashboard className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">Panel Administrativo</span>
                  </Link>
                )}
                <Link to="/perfil" onClick={() => setMenuAbierto(false)}
                  className="px-4 py-3 mb-2 bg-surface rounded-lg flex items-center gap-3 hover:bg-primary/5 transition-colors">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                  <div>
                    <p className="text-xs text-text-muted">Conectado como:</p>
                    <p className="text-sm font-medium text-primary capitalize">{perfil?.nombre || usuario.email}</p>
                  </div>
                </Link>
              </>
            )}
            <Link to="/" onClick={() => setMenuAbierto(false)}
              className="px-4 py-2 rounded-lg hover:bg-surface text-text-primary transition-colors">
              Inicio
            </Link>
            <Link to="/catalogo" onClick={() => setMenuAbierto(false)}
              className="px-4 py-2 rounded-lg hover:bg-surface text-text-primary transition-colors">
              Catálogo
            </Link>

            {!usuario && (
              <Link to="/login" onClick={() => setMenuAbierto(false)}
                className="px-4 py-2 mt-2 bg-primary text-white text-center rounded-lg hover:bg-primary-light transition-colors">
                Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
