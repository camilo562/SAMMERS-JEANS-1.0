/**
 * PÁGINA: ActualizarPassword
 * 
 * PASO 2 del flujo de recuperación de contraseña.
 * El usuario llega aquí desde el enlace enviado a su correo por Supabase.
 * 
 * ¿Qué ocurre en segundo plano?
 * - Supabase inyecta el access_token en el hash de la URL (ej: #access_token=xxx&type=recovery).
 * - El SDK de Supabase detecta automáticamente este token al inicializarse y 
 *   establece una sesión temporal para el usuario.
 * - Con esa sesión activa, podemos llamar a supabase.auth.updateUser() para
 *   actualizar la contraseña sin necesidad de saber la contraseña antigua.
 * - Una vez actualizada, redirigimos al login.
 * 
 * IMPORTANTE: Esta página debe existir en la ruta /actualizar-password y esa URL
 * debe estar registrada en Supabase Dashboard → Auth → URL Configuration → Redirect URLs.
 */
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { actualizarPassword } from '../services/authService'
import { supabase } from '../services/supabaseClient'
import { useSEO } from '../hooks/useSEO'

function ActualizarPassword() {
  useSEO({
    titulo: 'Nueva Contraseña',
    descripcion: 'Establece tu nueva contraseña para SAMMERS-JEANS.',
  })

  const navigate = useNavigate()

  // Estados del formulario
  const [formData, setFormData] = useState({ password: '', confirmar: '' })
  const [errores, setErrores] = useState({})
  const [errorGlobal, setErrorGlobal] = useState('')
  const [cargando, setCargando] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)

  // Estados de la sesión de recuperación
  const [sesionLista, setSesionLista] = useState(false)   // token de recuperación detectado
  const [verificando, setVerificando] = useState(true)    // mientras verificamos la sesión
  const [exito, setExito] = useState(false)               // contraseña actualizada con éxito

  /**
   * Al montar, escuchamos el evento PASSWORD_RECOVERY de Supabase.
   * Supabase emite este evento cuando detecta el token en la URL.
   * Si no se detecta el token (usuario llegó sin el link de recuperación),
   * verificamos si hay sesión de todas formas.
   */
  useEffect(() => {
    // Listener de eventos de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        // El token de recuperación fue detectado y validado por Supabase ✅
        setSesionLista(true)
        setVerificando(false)
      } else if (event === 'SIGNED_IN' && session) {
        // Si ya había sesión activa por el token
        setSesionLista(true)
        setVerificando(false)
      }
    })

    // Timeout de seguridad: si en 3s no detectamos el evento, asumimos que
    // el link no es válido o ya expiró.
    const timeout = setTimeout(() => {
      setVerificando(false)
    }, 3000)

    return () => {
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [])

  /**
   * Mide la fortaleza de la contraseña para mostrar retroalimentación visual.
   * Retorna un objeto con el nivel (0-4) y descripción.
   */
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
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: null }))
  }

  /**
   * Valida las reglas de la nueva contraseña antes de enviar.
   */
  const validar = () => {
    const nuevosErrores = {}

    if (!formData.password) {
      nuevosErrores.password = 'La nueva contraseña es obligatoria'
    } else if (formData.password.length < 8) {
      nuevosErrores.password = 'Debe tener al menos 8 caracteres'
    }

    if (!formData.confirmar) {
      nuevosErrores.confirmar = 'Confirma tu nueva contraseña'
    } else if (formData.password !== formData.confirmar) {
      nuevosErrores.confirmar = 'Las contraseñas no coinciden'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorGlobal('')

    if (!validar()) return

    setCargando(true)
    try {
      await actualizarPassword(formData.password)
      setExito(true)

      // Redirigir al login después de 3 segundos
      setTimeout(() => navigate('/login'), 3000)
    } catch (error) {
      setErrorGlobal('No se pudo actualizar la contraseña. El enlace puede haber expirado. Solicita uno nuevo.')
      console.error('Error al actualizar contraseña:', error.message)
    } finally {
      setCargando(false)
    }
  }

  // ─── ESTADO: Verificando sesión (spinner inicial) ────────────────────────────
  if (verificando) {
    return (
      <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
        <div className="text-center animate-fade-in">
          <svg className="animate-spin w-10 h-10 text-primary mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-text-secondary">Verificando enlace de recuperación...</p>
        </div>
      </div>
    )
  }

  // ─── ESTADO: Link inválido o expirado ───────────────────────────────────────
  if (!sesionLista) {
    return (
      <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-display font-bold text-primary mb-3">
            Enlace inválido o expirado
          </h1>
          <p className="text-text-secondary mb-6">
            Este enlace de recuperación no es válido o ya fue utilizado.
            Los enlaces expiran después de 1 hora.
          </p>
          <Link
            to="/recuperar-password"
            className="inline-block bg-primary text-white py-2.5 px-6 rounded-lg font-medium hover:bg-primary-light transition-colors"
          >
            Solicitar nuevo enlace
          </Link>
        </div>
      </div>
    )
  }

  // ─── ESTADO: Contraseña actualizada con éxito ────────────────────────────────
  if (exito) {
    return (
      <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-display font-bold text-primary mb-3">
            ¡Contraseña actualizada!
          </h1>
          <p className="text-text-secondary mb-2">
            Tu contraseña fue restablecida con éxito.
          </p>
          <p className="text-text-muted text-sm mb-6">
            Serás redirigido al inicio de sesión en unos segundos...
          </p>
          <Link
            to="/login"
            className="inline-block bg-primary text-white py-2.5 px-6 rounded-lg font-medium hover:bg-primary-light transition-colors"
          >
            Ir al inicio de sesión
          </Link>
        </div>
      </div>
    )
  }

  // ─── FORMULARIO: Nueva contraseña ───────────────────────────────────────────
  return (
    <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-fade-in">

        <div className="bg-white rounded-2xl shadow-lg border border-border p-8">

          {/* Ícono decorativo */}
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>

          <h1 className="text-2xl font-display font-bold text-primary mb-2 text-center">
            Nueva contraseña
          </h1>
          <p className="text-text-secondary text-sm text-center mb-6">
            Elige una contraseña segura para tu cuenta.
          </p>

          {/* Error global */}
          {errorGlobal && (
            <div className="bg-error/10 border border-error/30 text-error rounded-lg p-3 mb-5 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {errorGlobal}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>

            {/* Nueva contraseña */}
            <div>
              <label htmlFor="password-nueva" className="block text-sm font-medium text-text-primary mb-1">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  id="password-nueva"
                  type={mostrarPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  className={`w-full px-4 py-2.5 pr-10 border rounded-lg focus:outline-none focus:ring-1 transition-all ${
                    errores.password
                      ? 'border-error focus:border-error focus:ring-error/30 bg-error/5'
                      : 'border-border focus:border-primary focus:ring-primary/30'
                  }`}
                />
                {/* Botón mostrar/ocultar */}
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

              {errores.password && (
                <p className="text-error text-xs mt-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errores.password}
                </p>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label htmlFor="password-confirmar" className="block text-sm font-medium text-text-primary mb-1">
                Confirmar contraseña
              </label>
              <div className="relative">
                <input
                  id="password-confirmar"
                  type={mostrarConfirmar ? 'text' : 'password'}
                  name="confirmar"
                  value={formData.confirmar}
                  onChange={handleChange}
                  placeholder="Repite tu nueva contraseña"
                  autoComplete="new-password"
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

              {errores.confirmar && (
                <p className="text-error text-xs mt-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errores.confirmar}
                </p>
              )}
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

            {/* Botón submit */}
            <button
              id="btn-actualizar-password"
              type="submit"
              disabled={cargando}
              className="w-full bg-primary text-white py-2.5 px-4 rounded-lg font-medium hover:bg-primary-light transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {cargando ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Actualizando...
                </>
              ) : (
                'Guardar nueva contraseña'
              )}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-text-secondary">
          <Link to="/login" className="text-primary font-medium hover:underline">
            ← Volver al inicio de sesión
          </Link>
        </p>

      </div>
    </div>
  )
}

export default ActualizarPassword
