/**
 * PÁGINA: RecuperarPassword
 * 
 * PASO 1 del flujo de recuperación de contraseña.
 * El usuario ingresa su correo y Supabase le envía un enlace seguro.
 * 
 * ¿Cómo funciona por dentro?
 * - Supabase genera un token único de un solo uso (OTP).
 * - Envía un correo con un link que contiene ese token.
 * - Cuando el usuario hace clic en el link, Supabase valida el token
 *   y redirige al usuario a la URL configurada en redirectTo (/actualizar-password),
 *   inyectando una sesión temporal en la URL (access_token en el hash).
 * - En esa URL (/actualizar-password), el usuario podrá ingresar su nueva contraseña.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { solicitarRecuperacionPassword } from '../services/authService'
import { useSEO } from '../hooks/useSEO'

function RecuperarPassword() {
  useSEO({
    titulo: 'Recuperar Contraseña',
    descripcion: 'Recupera el acceso a tu cuenta SAMMERS-JEANS. Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.',
  })

  const [email, setEmail] = useState('')
  const [errorEmail, setErrorEmail] = useState('')
  const [errorGlobal, setErrorGlobal] = useState('')
  const [cargando, setCargando] = useState(false)

  // Estado para mostrar la pantalla de éxito una vez enviado el correo
  const [enviado, setEnviado] = useState(false)

  /**
   * Valida que el campo de email no esté vacío y tenga formato correcto.
   * Retorna true si es válido.
   */
  const validar = () => {
    if (!email.trim()) {
      setErrorEmail('El correo electrónico es obligatorio')
      return false
    }
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!regexEmail.test(email)) {
      setErrorEmail('Ingresa un correo válido')
      return false
    }
    setErrorEmail('')
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorGlobal('')

    if (!validar()) return

    setCargando(true)
    try {
      // La URL a la que Supabase redirigirá al usuario tras validar el token.
      // Debe coincidir con las URLs permitidas en tu proyecto de Supabase:
      // Dashboard → Authentication → URL Configuration → Redirect URLs
      const redirectTo = `${window.location.origin}/actualizar-password`
      await solicitarRecuperacionPassword(email, redirectTo)

      //  Si no hay error, mostramos la pantalla de éxito
      setEnviado(true)
    } catch (error) {
      // Supabase no revela si el correo existe o no (por seguridad).
      // Aun así mostramos un mensaje genérico si hay fallo de red u otro error.
      setErrorGlobal('Ocurrió un error al enviar el correo. Inténtalo de nuevo.')
      console.error('Error al solicitar recuperación:', error.message)
    } finally {
      setCargando(false)
    }
  }

  // ─── PANTALLA DE ÉXITO ───────────────────────────────────────────────────────
  if (enviado) {
    return (
      <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center animate-fade-in">

          {/* Ícono de correo enviado */}
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>

          <h1 className="text-2xl font-display font-bold text-primary mb-3">
            ¡Revisa tu correo!
          </h1>
          <p className="text-text-secondary mb-2">
            Enviamos un enlace de recuperación a:
          </p>
          <p className="font-semibold text-primary mb-6 break-all">{email}</p>

          <div className="bg-surface rounded-xl p-4 text-left mb-6 border border-border text-sm text-text-secondary space-y-2">
            <p className="flex items-start gap-2">
              <span className="text-accent font-bold mt-0.5">1.</span>
              Abre el correo que te enviamos.
            </p>
            <p className="flex items-start gap-2">
              <span className="text-accent font-bold mt-0.5">2.</span>
              Haz clic en el botón <strong>"Restablecer contraseña"</strong>.
            </p>
            <p className="flex items-start gap-2">
              <span className="text-accent font-bold mt-0.5">3.</span>
              Serás redirigido para crear una nueva contraseña.
            </p>
          </div>

          <p className="text-xs text-text-muted mb-6">
            ¿No lo encuentras? Revisa tu carpeta de spam o correo no deseado.
            El enlace expira en 1 hora.
          </p>

          {/* Opción de reenviar */}
          <button
            onClick={() => { setEnviado(false); setEmail('') }}
            className="text-primary text-sm font-medium hover:underline"
          >
            ← Enviar a otro correo
          </button>
        </div>
      </div>
    )
  }

  // ─── FORMULARIO PRINCIPAL ────────────────────────────────────────────────────
  return (
    <div className="min-h-[calc(100vh-4rem-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-fade-in">

        {/* Card principal */}
        <div className="bg-white rounded-2xl shadow-lg border border-border p-8">

          {/* Ícono decorativo */}
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>

          <h1 className="text-2xl font-display font-bold text-primary mb-2 text-center">
            ¿Olvidaste tu contraseña?
          </h1>
          <p className="text-text-secondary text-sm text-center mb-6">
            Ingresa tu correo y te enviaremos un enlace para restablecerla.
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
            {/* Campo email */}
            <div>
              <label
                htmlFor="email-recuperar"
                className="block text-sm font-medium text-text-primary mb-1"
              >
                Correo Electrónico
              </label>
              <input
                id="email-recuperar"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errorEmail) setErrorEmail('')
                }}
                placeholder="tucorreo@ejemplo.com"
                autoComplete="email"
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-1 transition-all ${errorEmail
                    ? 'border-error focus:border-error focus:ring-error/30 bg-error/5'
                    : 'border-border focus:border-primary focus:ring-primary/30'
                  }`}
              />
              {errorEmail && (
                <p className="text-error text-xs mt-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errorEmail}
                </p>
              )}
            </div>

            {/* Botón de envío */}
            <button
              id="btn-enviar-recuperacion"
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
                  Enviando...
                </>
              ) : (
                'Enviar enlace de recuperación'
              )}
            </button>
          </form>
        </div>

        {/* Links de navegación */}
        <div className="mt-5 text-center space-y-2">
          <p className="text-sm text-text-secondary">
            ¿Recordaste tu contraseña?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Inicia sesión
            </Link>
          </p>
          <p className="text-sm text-text-secondary">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="text-primary font-medium hover:underline">
              Regístrate gratis
            </Link>
          </p>
        </div>

      </div>
    </div>
  )
}

export default RecuperarPassword
