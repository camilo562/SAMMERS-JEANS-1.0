/**
 * COMPONENTE: ErrorBoundary (Barrera de Errores)
 * Captura cualquier error JavaScript inesperado que ocurra en sus 
 * componentes hijos. En lugar de que la app se rompa por completo 
 * y muestre una pantalla en blanco, este componente muestra una 
 * interfaz amigable con opciones para que el usuario pueda recuperarse.
 * 
 * NOTA TÉCNICA: Este es un "componente de clase" (Class Component).
 * En React, los ErrorBoundaries SOLO pueden ser componentes de clase 
 * porque necesitan los métodos de ciclo de vida `componentDidCatch` 
 * y `getDerivedStateFromError`, que no están disponibles en 
 * componentes funcionales con hooks.
 */
import { Component } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    // Estado inicial: sin errores
    this.state = {
      tieneError: false,
      error: null,
      info: null
    }
  }

  /**
   * MÉTODO: getDerivedStateFromError
   * Se ejecuta cuando un componente hijo lanza un error.
   * Actualiza el estado para que el siguiente render muestre la UI de error.
   * Es un método estático (no tiene acceso a "this").
   */
  static getDerivedStateFromError(error) {
    return { tieneError: true, error }
  }

  /**
   * MÉTODO: componentDidCatch
   * Se ejecuta después de que el error fue capturado.
   * Ideal para enviar el error a un servicio de monitoreo (ej: Sentry).
   * Por ahora, lo registramos en consola para debugging.
   */
  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturó un error:', error)
    console.error('Información del componente afectado:', info.componentStack)
    this.setState({ info })
  }

  /**
   * Reinicia el estado de error para que React intente re-renderizar
   * el árbol de componentes desde cero.
   */
  handleReintentar = () => {
    this.setState({ tieneError: false, error: null, info: null })
  }

  render() {
    if (this.state.tieneError) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-lg border border-border max-w-lg w-full p-8 text-center animate-fade-in">

            {/* Ícono de advertencia */}
            <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-error" />
            </div>

            {/* Título y mensaje */}
            <h1 className="font-display font-bold text-2xl text-primary mb-2">
              Algo salió mal
            </h1>
            <p className="text-text-secondary text-sm leading-relaxed mb-2">
              Ocurrió un error inesperado en esta sección de la tienda.
              No te preocupes, tus datos y tu carrito están seguros.
            </p>

            {/* Detalle técnico (solo en desarrollo) */}
            {import.meta.env.DEV && this.state.error && (
              <details className="mt-4 mb-6 text-left border border-border rounded-lg overflow-hidden">
                <summary className="px-4 py-2 bg-surface text-xs font-mono text-text-muted cursor-pointer hover:bg-border/30 transition-colors">
                  Detalle técnico (solo visible en desarrollo)
                </summary>
                <pre className="p-4 text-[11px] text-error bg-error/5 overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}

            {/* Acciones */}
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={this.handleReintentar}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-5 
                           border border-primary text-primary rounded-xl font-semibold text-sm
                           hover:bg-primary/5 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Reintentar
              </button>
              <a
                href="/"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-5
                           bg-primary text-white rounded-xl font-semibold text-sm
                           hover:bg-primary-light transition-colors"
              >
                <Home className="w-4 h-4" />
                Ir al inicio
              </a>
            </div>
          </div>
        </div>
      )
    }

    // Si no hay error, renderiza los componentes hijos normalmente
    return this.props.children
  }
}

export default ErrorBoundary
