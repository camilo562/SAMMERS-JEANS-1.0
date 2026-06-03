import { NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag,
  Users, Tag, LogOut, ChevronRight, Menu, X, ArrowLeft, BarChart
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { cerrarSesion } from '../../services/authService'

const NAV_ITEMS = [
  { to: '/admin',            label: 'Dashboard',   Icono: LayoutDashboard, end: true },
  { to: '/admin/productos',  label: 'Productos',   Icono: Package },
  { to: '/admin/pedidos',    label: 'Pedidos',     Icono: ShoppingBag },
  { to: '/admin/usuarios',   label: 'Usuarios',    Icono: Users },
  { to: '/admin/promociones',label: 'Promociones', Icono: Tag },
  { to: '/admin/reportes',   label: 'Reportes',    Icono: BarChart },
]

function AdminLayout({ children }) {
  const { perfil } = useAuth()
  const navigate = useNavigate()
  const [sidebarAbierto, setSidebarAbierto] = useState(false)

  const handleLogout = async () => {
    await cerrarSesion()
    navigate('/login')
  }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-primary text-white">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-sm">SJ</span>
          </div>
          <div>
            <p className="font-display font-bold text-sm leading-none">SAMMERS-JEANS</p>
            <p className="text-white/50 text-xs mt-0.5">Panel Administrador</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group border border-white/20 bg-white/5 hover:bg-white/10 text-white mb-6">
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span className="flex-1">Volver al Catálogo</span>
        </Link>

        {NAV_ITEMS.map(({ to, label, Icono, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarAbierto(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all group
               ${isActive
                 ? 'bg-white/20 text-white'
                 : 'text-white/60 hover:text-white hover:bg-white/10'}`
            }
          >
            <Icono className="w-4 h-4 shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Admin info + logout */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white truncate capitalize">
              {perfil?.nombre} {perfil?.apellido}
            </p>
            <p className="text-[10px] text-white/40">Administrador</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-white/60
                     hover:text-white hover:bg-white/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Sidebar escritorio */}
      <div className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 shadow-xl z-30">
        <Sidebar />
      </div>

      {/* Sidebar móvil (overlay) */}
      {sidebarAbierto && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarAbierto(false)} />
          <div className="relative w-64 h-full flex flex-col shadow-2xl">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Contenido principal */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen">
        {/* Header móvil */}
        <header className="lg:hidden bg-white border-b border-border px-4 py-3 flex items-center gap-3 sticky top-0 z-20">
          <button
            onClick={() => setSidebarAbierto(true)}
            className="p-2 rounded-lg hover:bg-surface transition-colors"
          >
            <Menu className="w-5 h-5 text-primary" />
          </button>
          <span className="font-display font-bold text-primary">Panel Admin</span>
        </header>

        {/* Área de página */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
