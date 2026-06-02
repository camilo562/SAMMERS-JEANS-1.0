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
  const [mostrarPassword, setMostrarPassword] = useState(false)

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
            <div className="relative">
              <input
                type={mostrarPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`w-full px-4 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                  errores.password ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
                }`}
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {mostrarPassword ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errores.password && <p className="text-error text-xs mt-1">{errores.password}</p>}
            <div className="flex justify-end mt-2">
              <Link
                to="/recuperar-password"
                className="text-xs text-primary hover:underline font-medium"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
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
