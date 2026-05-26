import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { iniciarSesion } from '../services/authService'
import { useSEO } from '../hooks/useSEO'

function Login() {
  // SEO: Título de la página de login
  useSEO({
    titulo: 'Iniciar Sesión',
    descripcion: 'Inicia sesión en SAMMERS-JEANS para gestionar tus pedidos y acceder a ofertas exclusivas.'
  })

  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    if (errores[name]) {
      setErrores({ ...errores, [name]: null })
    }
  }

  const validarFormulario = () => {
    const nuevosErrores = {}
    if (!formData.email.trim()) nuevosErrores.email = 'El correo electrónico es obligatorio'
    if (!formData.password) nuevosErrores.password = 'La contraseña es obligatoria'

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorGlobal('')

    if (!validarFormulario()) {
      return
    }

    setCargando(true)
    try {
      await iniciarSesion(formData)
      navigate('/')
    } catch (error) {
      if (error.message.includes('Invalid login credentials')) {
        setErrorGlobal('Correo o contraseña incorrectos')
      } else {
        setErrorGlobal(error.message || 'Error al iniciar sesión')
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-border p-8">
        <h2 className="text-2xl font-display font-bold text-primary mb-6 text-center">Iniciar Sesión</h2>
        
        {errorGlobal && (
          <div className="bg-error/10 border border-error/30 text-error rounded-lg p-3 mb-6 text-sm">
            {errorGlobal}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Correo Electrónico</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                errores.email ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
              }`}
            />
            {errores.email && <p className="text-error text-xs mt-1">{errores.email}</p>}
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                errores.password ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
              }`}
            />
            {errores.password && <p className="text-error text-xs mt-1">{errores.password}</p>}
          </div>

          {/* Botón */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-light transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-6"
          >
            {cargando ? 'Iniciando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          ¿No tienes una cuenta?{' '}
          <Link to="/registro" className="text-primary font-medium hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
