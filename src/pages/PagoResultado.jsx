/**
 * PÁGINA: Resultado del Pago
 *
 * FLUJO:
 * 1. Wompi redirige aquí con ?id=TRANSACTION_ID tras completar el pago.
 * 2. Consultamos a Wompi el estado real de esa transacción.
 * 3. Solo si el estado es APPROVED → creamos el pedido en la BD.
 * 4. Si el estado es DECLINED/ERROR → mostramos el error, sin crear pedido.
 * 5. Si el estado es PENDING → creamos el pedido en estado 'pendiente'
 *    (ej. Nequi o PSE que confirman después).
 *
 * NOTA: El pedido NUNCA se crea en Checkout.jsx. Solo se crea aquí,
 * una vez que Wompi ha confirmado la transacción.
 */
import { useEffect, useState, useRef } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { crearPedido, guardarReferenciaWompi, actualizarEstadoPedidoWompi } from '../services/pedidosService'
import { consultarTransaccionWompi } from '../services/wompiService'
import { CheckCircle, XCircle, Clock, ShoppingBag, ChevronRight, ArrowLeft } from 'lucide-react'
import { useSEO } from '../hooks/useSEO'

function PagoResultado() {
  useSEO({
    titulo: 'Estado de tu Pago',
    descripcion: 'Verificando el estado de tu pago en SAMMERS-JEANS.'
  })

  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  // Wompi redirige con el id de transacción en la URL: ?id=ID_TRANSACCION
  const wompiTransactionId = searchParams.get('id')

  const [estadoPago, setEstadoPago] = useState('cargando') // cargando, pagado, cancelado, pendiente, error
  const [mensajeError, setMensajeError] = useState('No encontramos información de la transacción en la URL.')
  const [pedidoInfo, setPedidoInfo] = useState(null)

  const verificado = useRef(false)

  useEffect(() => {
    const verificarYCrearPedido = async () => {
      if (!wompiTransactionId) {
        setEstadoPago('error')
        return
      }

      // Evitar doble ejecución (StrictMode en desarrollo)
      if (verificado.current) return
      verificado.current = true

      try {
        // 1. Consultar el estado real a la API de Wompi
        const txData = await consultarTransaccionWompi(wompiTransactionId)

        // 2. Determinar si debemos crear el pedido
        //    - APPROVED  → pagado (crear pedido en 'pagado')
        //    - PENDING   → pendiente (crear pedido en 'pendiente', ej. Nequi)
        //    - DECLINED / ERROR / VOIDED → no crear pedido, mostrar error
        const statusWompi = txData.status

        if (statusWompi === 'DECLINED' || statusWompi === 'ERROR' || statusWompi === 'VOIDED') {
          // Pago fallido → NO creamos ningún pedido
          setMensajeError('Tu banco o método de pago rechazó la transacción. No se realizó ningún cargo.')
          setEstadoPago('cancelado')
          // Limpiar contexto del checkout para que pueda intentarlo de nuevo
          sessionStorage.removeItem('sammers_checkout_context')
          return
        }

        // 3. Recuperar el contexto guardado en sessionStorage por Checkout.jsx
        const contextoRaw = sessionStorage.getItem('sammers_checkout_context')
        if (!contextoRaw) {
          // Si no hay contexto (ej. usuario abrió esta URL directamente),
          // no podemos crear el pedido. Mostramos un aviso informativo.
          setMensajeError(
            'No encontramos el contexto de tu compra. Si ya realizaste el pago, contacta con soporte indicando el ID: ' + wompiTransactionId
          )
          setEstadoPago('error')
          return
        }

        const contexto = JSON.parse(contextoRaw)

        // 4. Crear el pedido en la base de datos (primer y único momento)
        const nuevoEstado = statusWompi === 'APPROVED' ? 'pagado' : 'pendiente'

        const pedidoGuardado = await crearPedido({
          usuarioId: contexto.usuarioId,
          items: contexto.items,
          datosEnvio: contexto.datosEnvio,
          subtotal: contexto.subtotal,
          costoEnvio: contexto.costoEnvio,
          estadoInicial: nuevoEstado
        })

        // 5. Guardar referencia y datos de Wompi en el pedido recién creado
        await guardarReferenciaWompi(pedidoGuardado.id, contexto.referencia)

        // Actualizar también con los datos completos de la transacción
        const pedidoFinal = await actualizarEstadoPedidoWompi(
          contexto.referencia,
          wompiTransactionId,
          statusWompi,
          txData.payment_method?.type || txData.payment_method_type
        )

        // 6. Limpiar el contexto de sessionStorage (compra finalizada)
        sessionStorage.removeItem('sammers_checkout_context')

        setPedidoInfo(pedidoFinal)
        setEstadoPago(pedidoFinal.estado)

      } catch (err) {
        console.error('Error procesando pago:', err)
        setMensajeError(err.message || 'Error al conectar con Wompi o al crear el pedido.')
        setEstadoPago('error')
      }
    }

    verificarYCrearPedido()
  }, [wompiTransactionId])

  // ── Estado: Cargando ──────────────────────────────────────────────────────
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

  // ── Estado: Error técnico ─────────────────────────────────────────────────
  if (estadoPago === 'error' || !wompiTransactionId) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <XCircle className="w-20 h-20 text-error mb-6" />
        <h2 className="font-display font-bold text-2xl text-primary mb-2">No pudimos verificar el pago</h2>
        <p className="text-text-secondary text-center max-w-md mb-8">
          {mensajeError}
        </p>
        <Link to="/perfil?tab=pedidos" className="bg-primary text-white px-6 py-3 rounded-xl font-medium">
          Ver mis pedidos
        </Link>
      </div>
    )
  }

  // ── Estado: Pago Rechazado ────────────────────────────────────────────────
  if (estadoPago === 'cancelado') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 animate-fade-in">
        <div className="bg-white rounded-3xl shadow-sm border border-border p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="font-display text-3xl font-bold text-primary mb-3">Pago Rechazado</h1>
          <p className="text-text-secondary mb-2">
            {mensajeError}
          </p>
          <p className="text-sm text-text-muted mb-8">
            No se generó ningún pedido. Puedes intentarlo nuevamente desde el carrito.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/carrito"
              className="flex items-center justify-center gap-2 flex-1 bg-white border border-border hover:border-primary text-text-primary px-6 py-3 rounded-xl font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al carrito
            </Link>
            <Link
              to="/catalogo"
              className="flex-1 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
            >
              Ver catálogo <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Estado: Pago exitoso o pendiente ─────────────────────────────────────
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
                <span className="font-mono font-medium">#{pedidoInfo.id.slice(0, 8).toUpperCase()}</span>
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
