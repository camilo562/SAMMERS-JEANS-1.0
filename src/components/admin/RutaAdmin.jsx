import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/**
 * Guardia de ruta para el panel de administración.
 * Permite el acceso solo si el usuario tiene rol = 'admin'.
 */
function RutaAdmin({ children }) {
  const { usuario, perfil, cargandoAuth } = useAuth()

  // Mientras carga la sesión, no redirigir
  if (cargandoAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-text-muted">Verificando acceso...</p>
        </div>
      </div>
    )
  }

  // Si no está autenticado → login
  if (!usuario) return <Navigate to="/login" replace />

  // Si está autenticado pero NO es admin → página principal
  if (perfil && perfil.rol !== 'admin') return <Navigate to="/" replace />

  return children
}

export default RutaAdmin
