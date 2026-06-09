import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { obtenerPedidoPorReferencia } from '../services/pedidosService'
import { CheckCircle, XCircle, Clock, ShoppingBag, ChevronRight } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'

function PagoResultado() {
  useSEO({
    titulo: 'Estado de tu Pago',
    descripcion: 'Verificando el estado de tu pago en SAMMERS-JEANS.'
  })

  const [searchParams] = useSearchParams()
  // Wompi redirige con el id de transacción en la URL: ?id=ID_TRANSACCION
  const wompiTransactionId = searchParams.get('id')
  
  const [estadoPago, setEstadoPago] = useState('cargando') // cargando, pagado, cancelado, pendiente
  const [pedidoInfo, setPedidoInfo] = useState(null)
  
  useEffect(() => {
    const verificarEstado = async () => {
      if (!wompiTransactionId) {
        setEstadoPago('error')
        return
      }

      try {
        // 1. Consultar el estado real a Wompi
        const { consultarTransaccionWompi } = await import('../services/wompiService')
        const txData = await consultarTransaccionWompi(wompiTransactionId)
        
        // 2. Actualizar nuestro backend con el estado de Wompi
        const { actualizarEstadoPedidoWompi } = await import('../services/pedidosService')
        const pedidoActualizado = await actualizarEstadoPedidoWompi(
          txData.reference, 
          wompiTransactionId, 
          txData.status
        )

        setPedidoInfo(pedidoActualizado)
        setEstadoPago(pedidoActualizado.estado)

      } catch (err) {
        console.error('Error procesando pago:', err)
        setEstadoPago('error')
      }
    }

    // Ejecutar verificación una vez al cargar la página
    verificarEstado()
  }, [wompiTransactionId])

  if (estadoPago === 'cargando') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 border-4 border-surface border-t-primary rounded-full animate-spin mb-6"></div>
        <h2 className="font-display font-bold text-2xl text-primary mb-2">Verificando tu pago</h2>
        <p className="text-text-secondary text-center max-w-md">
          Estamos confirmando la transacción con tu banco. Esto puede tardar unos segundos...
        </p>
      </div>
    )
  }

  if (estadoPago === 'error' || !wompiTransactionId) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <XCircle className="w-20 h-20 text-error mb-6" />
        <h2 className="font-display font-bold text-2xl text-primary mb-2">No pudimos verificar el pago</h2>
        <p className="text-text-secondary text-center max-w-md mb-8">
          No encontramos información de la transacción en la URL. 
        </p>
        <Link to="/perfil?tab=pedidos" className="bg-primary text-white px-6 py-3 rounded-xl font-medium">
          Ver mis pedidos
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-sm border border-border p-8 text-center">
        
        {estadoPago === 'pagado' && (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="font-display text-3xl font-bold text-primary mb-3">¡Pago Exitoso!</h1>
            <p className="text-text-secondary mb-8">
              Tu pedido ha sido confirmado y ya estamos preparándolo para el envío.
            </p>
          </>
        )}

        {estadoPago === 'cancelado' && (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="font-display text-3xl font-bold text-primary mb-3">Pago Rechazado</h1>
            <p className="text-text-secondary mb-8">
              Lo sentimos, tu banco o método de pago ha rechazado la transacción.
            </p>
          </>
        )}

        {estadoPago === 'pendiente' && (
          <>
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-10 h-10 text-yellow-600" />
            </div>
            <h1 className="font-display text-3xl font-bold text-primary mb-3">Pago en Proceso</h1>
            <p className="text-text-secondary mb-8">
              Tu transacción está siendo procesada (ej. por Nequi o transferencia). 
              Te notificaremos cuando el banco nos confirme.
            </p>
          </>
        )}

        {pedidoInfo && (
          <div className="bg-surface rounded-2xl p-6 text-left mb-8">
            <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" /> Resumen del Pedido
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Número de pedido:</span>
                <span className="font-mono font-medium">#{pedidoInfo.id.slice(0,8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Total pagado:</span>
                <span className="font-bold text-primary">$ {pedidoInfo.total.toLocaleString('es-CO')} COP</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/perfil?tab=pedidos" 
            className="flex-1 bg-white border border-border hover:border-primary text-text-primary px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            Ver estado del pedido
          </Link>
          <Link 
            to="/catalogo" 
            className="flex-1 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
          >
            Seguir comprando <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  )
}

export default PagoResultado
