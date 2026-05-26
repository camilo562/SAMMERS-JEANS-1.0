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
  })

  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)
  const [errorGlobal, setErrorGlobal] = useState('')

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
    if (!formData.numero_documento.trim()) nuevosErrores.numero_documento = 'El número de documento es obligatorio'
    if (!formData.telefono.trim()) nuevosErrores.telefono = 'El teléfono es obligatorio'
    if (!formData.email.trim()) nuevosErrores.email = 'El correo electrónico es obligatorio'
    if (!formData.password) nuevosErrores.password = 'La contraseña es obligatoria'
    else if (formData.password.length < 6) nuevosErrores.password = 'La contraseña debe tener al menos 6 caracteres'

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
