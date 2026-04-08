import { useEffect, useState } from 'react'
import { Users, Shield, User } from 'lucide-react'
import { obtenerTodosPerfiles, actualizarRolUsuario } from '../../services/adminService'

function formatFecha(f) {
  return new Date(f).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

function Usuarios() {
  const [perfiles, setPerfiles] = useState([])
  const [cargando, setCargando] = useState(true)
  const [actualizando, setActualizando] = useState(null)

  useEffect(() => {
    obtenerTodosPerfiles()
      .then(setPerfiles)
      .catch(console.error)
      .finally(() => setCargando(false))
  }, [])

  const cambiarRol = async (id, rolActual) => {
    const nuevoRol = rolActual === 'admin' ? 'cliente' : 'admin'
    if (!confirm(`¿Cambiar rol a "${nuevoRol}"?`)) return
    setActualizando(id)
    try {
      await actualizarRolUsuario(id, nuevoRol)
      setPerfiles(prev => prev.map(p => p.id === id ? { ...p, rol: nuevoRol } : p))
    } catch (e) { alert(e.message) }
    finally { setActualizando(null) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary">Usuarios</h1>
        <p className="text-text-muted text-sm mt-1">{perfiles.length} usuarios registrados</p>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        {cargando ? (
          <div className="p-8 text-center text-text-muted animate-pulse">Cargando usuarios...</div>
        ) : perfiles.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-border mx-auto mb-3" />
            <p className="text-sm text-text-muted">No hay usuarios registrados.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {perfiles.map(p => (
              <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-surface/40 transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  {p.rol === 'admin'
                    ? <Shield className="w-5 h-5 text-primary" />
                    : <User className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary capitalize truncate">
                    {p.nombre} {p.apellido}
                  </p>
                  <p className="text-xs text-text-muted">
                    {p.tipo_documento} {p.numero_documento} · Tel: {p.telefono}
                  </p>
                  <p className="text-xs text-text-muted">Registrado: {formatFecha(p.created_at)}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize
                    ${p.rol === 'admin'
                      ? 'bg-primary/10 text-primary border-primary/20'
                      : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                    {p.rol}
                  </span>
                  <button
                    onClick={() => cambiarRol(p.id, p.rol)}
                    disabled={actualizando === p.id}
                    className="text-xs px-3 py-1.5 border border-border rounded-lg hover:border-primary hover:text-primary transition-colors text-text-secondary disabled:opacity-50"
                  >
                    {actualizando === p.id ? '...' : p.rol === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Usuarios
