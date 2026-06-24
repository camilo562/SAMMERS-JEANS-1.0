/**
 * SERVICIO: Integración con Wompi
 * Maneja la lógica de la pasarela de pagos en el frontend.
 *
 * Flujo:
 * 1. Se genera una referencia única para el pedido.
 * 2. Se calcula la firma de integridad (SHA-256) del lado del cliente.
 * 3. Se abre el Widget de Wompi con la configuración completa.
 * 4. Wompi redirige al usuario a /pago-resultado con ?id=TRANSACTION_ID
 */

/**
 * Genera una referencia única para cada intento de pago.
 * Formato: SAMMERS-{UUID_PEDIDO}-{TIMESTAMP_MS}
 */
export function generarReferenciaWompi(pedidoId) {
  return `SAMMERS-${pedidoId}-${Date.now()}`
}

/**
 * Calcula la firma de integridad requerida por Wompi.
 * Fórmula: SHA256(referencia + amountInCents + "COP" + integritySecret)
 */
async function calcularFirmaIntegridad(referencia, amountInCents, integritySecret) {
  const cadena = `${referencia}${amountInCents}COP${integritySecret.trim()}`
  const encoder = new TextEncoder()
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(cadena))
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Abre el Widget de Checkout de Wompi.
 * @param {object} opciones
 * @param {number} opciones.amountInCents  - Total del pedido en centavos COP
 * @param {string} opciones.referencia     - Referencia única del pedido
 * @param {object} [opciones.customerData] - Datos del comprador (opcional, pre-llena el formulario)
 * @returns {Promise<object>} Resuelve con el objeto transaction de Wompi al cerrar el widget
 */
export function abrirWidgetWompi({ amountInCents, referencia, customerData }) {
  return new Promise(async (resolve, reject) => {
    try {
      const publicKey = import.meta.env.VITE_WOMPI_PUBLIC_KEY
      const integritySecret = import.meta.env.VITE_WOMPI_INTEGRITY_SECRET

      // Validar que existan las llaves
      if (!publicKey) {
        throw new Error('Falta VITE_WOMPI_PUBLIC_KEY en .env.local')
      }
      if (!integritySecret) {
        throw new Error('Falta VITE_WOMPI_INTEGRITY_SECRET en .env.local')
      }

      // Asegurar que el monto sea un entero (Wompi no acepta decimales)
      const montoEnteroCents = Math.round(amountInCents)

      // Generar la firma de integridad
      const hashHex = await calcularFirmaIntegridad(referencia, montoEnteroCents, integritySecret)

      // Construir la configuración del widget
      const configWidget = {
        currency: 'COP',
        amountInCents: montoEnteroCents,
        reference: referencia,
        publicKey: publicKey.trim(),
        signature: { integrity: hashHex }
        // Eliminamos redirectUrl para que use el callback de React
      }

      // Agregar datos del comprador si están disponibles (pre-llena el formulario de Wompi)
      if (customerData?.email) {
        configWidget.customerData = {
          email: customerData.email,
          fullName: customerData.fullName || '',
          phoneNumber: customerData.phoneNumber || '',
          phoneNumberPrefix: customerData.phoneNumberPrefix || '+57',
          legalId: customerData.legalId || '',
          legalIdType: customerData.legalIdType || 'CC'
        }
      }

      // Validar que el widget de Wompi esté cargado
      if (typeof window.WidgetCheckout === 'undefined') {
        throw new Error(
          'El widget de Wompi no está cargado. Verifica que el script esté en index.html y que haya conexión a internet.'
        )
      }

      // Usar setTimeout para abrir el widget fuera del ciclo de renderizado de React.
      // Esto evita el error 'removeChild' que ocurre cuando el widget de Wompi
      // modifica el DOM al mismo tiempo que React hace actualizaciones de estado.
      setTimeout(() => {
        try {
          const checkout = new window.WidgetCheckout(configWidget)

          // Flag para saber si el callback oficial de Wompi ya disparó.
          let callbackFired = false

          // ─────────────────────────────────────────────────────────────────
          // SAFETY NET: Cuando el usuario cierra el widget con la X sin pagar,
          // Wompi no siempre dispara el callback de checkout.open().
          // Esto deja la Promise colgada indefinidamente y el botón
          // se queda en "Abriendo pasarela..." para siempre.
          //
          // Solución: Escuchar el evento 'focus' de la ventana principal.
          // Cuando el modal de Wompi se cierra, la ventana recupera el foco.
          // Si en ese momento el callback aún no ha disparado, resolvemos
          // con null para que el Checkout pueda mostrar el aviso y
          // desbloquear el botón de pago.
          // ─────────────────────────────────────────────────────────────────
          const onWindowFocus = () => {
            window.removeEventListener('focus', onWindowFocus)
            if (!callbackFired) {
              console.warn('[Wompi] Widget cerrado sin completar el pago (detectado por window.focus).')
              resolve(null) // → Checkout recibirá null y mostrará el aviso
            }
          }

          // Registrar el listener con un pequeño delay para evitar que se
          // dispare inmediatamente si la ventana ya tiene foco al abrir.
          setTimeout(() => {
            window.addEventListener('focus', onWindowFocus)
          }, 500)

          checkout.open((result) => {
            // Callback oficial de Wompi: se dispara al completar o cancelar
            // el pago desde dentro del widget (no solo al cerrar con X).
            callbackFired = true
            window.removeEventListener('focus', onWindowFocus) // limpiar listener
            resolve(result?.transaction ?? null)
          })

        } catch (widgetError) {
          console.error('[Wompi] Error interno del widget:', widgetError)
          const errorMsg = widgetError?.message || String(widgetError)
          reject(new Error(`No se pudo abrir el widget de Wompi: ${errorMsg}`))
        }
      }, 0)

    } catch (error) {
      console.error('[Wompi] Error al abrir el widget:', error.message)
      reject(error)
    }
  })
}

/**
 * Consulta el estado de una transacción directamente a la API de Wompi.
 * @param {string} transactionId - ID de la transacción devuelto por Wompi
 * @returns {Promise<object>} Datos de la transacción (status, reference, etc)
 */
export async function consultarTransaccionWompi(transactionId, retries = 3, delayMs = 1500) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`https://sandbox.wompi.co/v1/transactions/${transactionId}`)
      const json = await response.json()
      
      if (!response.ok) {
        // Si es 404 y aún tenemos reintentos, lanzamos error para que el catch lo maneje y espere
        if (response.status === 404 && attempt < retries) {
          throw new Error('Transacción aún no encontrada (404)')
        }
        throw new Error(json.error?.messages?.join(', ') || 'Error al consultar Wompi')
      }
      return json.data
    } catch (error) {
      console.warn(`[Wompi] Intento ${attempt} fallido consultando transacción:`, error.message)
      if (attempt < retries) {
        await new Promise(resolve => setTimeout(resolve, delayMs))
      } else {
        console.error('[Wompi] Error final consultando transacción:', error)
        throw error
      }
    }
  }
}
