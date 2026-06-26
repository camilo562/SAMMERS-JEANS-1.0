import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registrarUsuario } from '../services/authService'
import { useSEO } from '../hooks/useSEO'

function Registro() {
  // SEO: Título de la página de registro
  useSEO({
    titulo: 'Crear Cuenta',
    descripcion: 'Regístrate en SAMMERS-JEANS para comprar los mejores jeans de Colombia con envio a todo el país.'
  })

  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    tipo_documento: 'CC',
    numero_documento: '',
    telefono: '',
    email: '',
    password: '',
    confirmar: '',
  })

  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)

  const medirFortaleza = (pass) => {
    let puntos = 0
    if (pass.length >= 8) puntos++
    if (/[A-Z]/.test(pass)) puntos++
    if (/[0-9]/.test(pass)) puntos++
    if (/[^A-Za-z0-9]/.test(pass)) puntos++

    const niveles = [
      { texto: '', color: '' },
      { texto: 'Débil', color: 'bg-error' },
      { texto: 'Regular', color: 'bg-warning' },
      { texto: 'Buena', color: 'bg-secondary' },
      { texto: 'Muy fuerte', color: 'bg-success' },
    ]
    return { nivel: puntos, ...niveles[puntos] }
  }

  const fortaleza = medirFortaleza(formData.password)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    // Limpiar el error de este campo al escribir
    if (errores[name]) {
      setErrores({ ...errores, [name]: null })
    }
  }

  const validarFormulario = () => {
    const nuevosErrores = {}
    
    if (!formData.nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio'
    if (!formData.apellido.trim()) nuevosErrores.apellido = 'El apellido es obligatorio'
    if (!formData.tipo_documento) nuevosErrores.tipo_documento = 'Seleccione el tipo de documento'
    if (!formData.numero_documento.trim()) {
      nuevosErrores.numero_documento = 'El número de documento es obligatorio'
    } else if (!/^\d{8,10}$/.test(formData.numero_documento)) {
      nuevosErrores.numero_documento = 'El documento debe tener entre 8 y 10 dígitos numéricos'
    }

    if (!formData.telefono.trim()) {
      nuevosErrores.telefono = 'El teléfono es obligatorio'
    } else if (!/^3\d{9}$/.test(formData.telefono)) {
      nuevosErrores.telefono = 'El teléfono debe tener 10 dígitos y empezar por 3'
    }
    
    if (!formData.email.trim()) {
      nuevosErrores.email = 'El correo electrónico es obligatorio'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      nuevosErrores.email = 'El formato del correo no es válido'
    } else if (!formData.email.endsWith('@gmail.com') && !formData.email.endsWith('@hotmail.com')) {
      nuevosErrores.email = 'El correo debe ser @gmail.com o @hotmail.com'
    }
    
    if (!formData.password) {
      nuevosErrores.password = 'La contraseña es obligatoria'
    } else if (formData.password.length < 8) {
      nuevosErrores.password = 'Debe tener al menos 8 caracteres'
    }

    if (!formData.confirmar) {
      nuevosErrores.confirmar = 'Confirma tu contraseña'
    } else if (formData.password !== formData.confirmar) {
      nuevosErrores.confirmar = 'Las contraseñas no coinciden'
    }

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
      await registrarUsuario(formData)
      // Redirigir al inicio después del registro exitoso
      navigate('/')
    } catch (error) {
      setErrorGlobal(error.message || 'Hubo un error al registrar el usuario')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-border p-8">
        <h2 className="text-2xl font-display font-bold text-primary mb-6 text-center">Crear Cuenta</h2>
        
        {errorGlobal && (
          <div className="bg-error/10 border border-error/30 text-error rounded-lg p-3 mb-6 text-sm">
            {errorGlobal}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Nombre</label>
              <input
                type="text"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                  errores.nombre ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
                }`}
              />
              {errores.nombre && <p className="text-error text-xs mt-1">{errores.nombre}</p>}
            </div>

            {/* Apellido */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Apellido</label>
              <input
                type="text"
                name="apellido"
                value={formData.apellido}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                  errores.apellido ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
                }`}
              />
              {errores.apellido && <p className="text-error text-xs mt-1">{errores.apellido}</p>}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_2fr] gap-4">
            {/* Tipo de Documento */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Tipo Doc.</label>
              <select
                name="tipo_documento"
                value={formData.tipo_documento}
                onChange={handleChange}
                className="w-full px-2 py-2 border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 bg-white"
              >
                <option value="CC">CC</option>
                <option value="TI">TI</option>
                <option value="CE">CE</option>
              </select>
            </div>

            {/* Número de Documento */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1">Número de Doc.</label>
              <input
                type="text"
                name="numero_documento"
                value={formData.numero_documento}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                  errores.numero_documento ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
                }`}
              />
              {errores.numero_documento && <p className="text-error text-xs mt-1">{errores.numero_documento}</p>}
            </div>
          </div>

          {/* Teléfono */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Teléfono</label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                errores.telefono ? 'border-error focus:border-error focus:ring-error/30 bg-error/5' : 'border-border focus:border-primary focus:ring-primary/30'
              }`}
            />
            {errores.telefono && <p className="text-error text-xs mt-1">{errores.telefono}</p>}
          </div>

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
                placeholder="Mínimo 8 caracteres"
                className={`w-full px-4 py-2.5 pr-10 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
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
            
            {/* Barra de fortaleza */}
            {formData.password && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        i <= fortaleza.nivel ? fortaleza.color : 'bg-border'
                      }`}
                    />
                  ))}
                </div>
                {fortaleza.texto && (
                  <p className="text-xs text-text-muted">
                    Fortaleza: <span className="font-medium text-text-secondary">{fortaleza.texto}</span>
                  </p>
                )}
              </div>
            )}
            
            {errores.password && <p className="text-error text-xs mt-1">{errores.password}</p>}
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Confirmar contraseña</label>
            <div className="relative">
              <input
                type={mostrarConfirmar ? 'text' : 'password'}
                name="confirmar"
                value={formData.confirmar}
                onChange={handleChange}
                placeholder="Repite tu contraseña"
                className={`w-full px-4 py-2.5 pr-10 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                  errores.confirmar
                    ? 'border-error focus:border-error focus:ring-error/30 bg-error/5'
                    : formData.confirmar && formData.password === formData.confirmar
                      ? 'border-success focus:border-success focus:ring-success/30'
                      : 'border-border focus:border-primary focus:ring-primary/30'
                }`}
              />
              <button
                type="button"
                onClick={() => setMostrarConfirmar((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                aria-label={mostrarConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {mostrarConfirmar ? (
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
              
              {/* Check visual si coinciden */}
              {formData.confirmar && formData.password === formData.confirmar && (
                <div className="absolute right-8 top-1/2 -translate-y-1/2">
                  <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            {errores.confirmar && <p className="text-error text-xs mt-1">{errores.confirmar}</p>}
          </div>
          
          {/* Tips de contraseña segura */}
          <div className="bg-surface rounded-lg p-3 border border-border text-xs text-text-muted space-y-1">
            <p className="font-medium text-text-secondary mb-1">Tu contraseña debe tener:</p>
            {[
              { cumple: formData.password.length >= 8, texto: 'Al menos 8 caracteres' },
              { cumple: /[A-Z]/.test(formData.password), texto: 'Una letra mayúscula' },
              { cumple: /[0-9]/.test(formData.password), texto: 'Un número' },
              { cumple: /[^A-Za-z0-9]/.test(formData.password), texto: 'Un símbolo (ej: @, #, $)' },
            ].map(({ cumple, texto }) => (
              <p key={texto} className={`flex items-center gap-1.5 ${cumple ? 'text-success' : 'text-text-muted'}`}>
                {cumple ? (
                  <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
                {texto}
              </p>
            ))}
          </div>

          {/* Botón */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-primary text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-light transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {cargando ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-text-secondary">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Registro
