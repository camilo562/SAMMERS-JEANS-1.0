import { useState } from 'react'
import { useSEO } from '../hooks/useSEO'
import { MessageCircle, HelpCircle, Send, CheckCircle2 } from 'lucide-react'

function PreguntasFrecuentes() {
  useSEO({
    titulo: 'Preguntas Frecuentes',
    descripcion: 'Encuentra respuestas a tus dudas o envíanos un mensaje directo.'
  })

  const [formulario, setFormulario] = useState({
    motivo: '',
    mensaje: ''
  })
  const [enviado, setEnviado] = useState(false)

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Aquí iría la lógica para enviar el mensaje al backend (ej. Supabase)
    console.log('Mensaje enviado:', formulario)
    setEnviado(true)
    setFormulario({ motivo: '', mensaje: '' })

    // Ocultar el mensaje de éxito después de unos segundos
    setTimeout(() => setEnviado(false), 5000)
  }

  const faqs = [
    {
      pregunta: '¿Cuánto tiempo tarda en llegar mi pedido?',
      respuesta: 'Los envíos nacionales generalmente toman entre 2 y 5 días hábiles dependiendo de tu ciudad. Recibirás un número de guía para rastrear tu paquete.'
    },
    {
      pregunta: '¿Cuáles son los métodos de pago aceptados?',
      respuesta: 'Trabajamos con Wompi, lo que nos permite aceptar pagos con Nequi, Bancolombia, tarjetas de crédito, débito y transferencias PSE de forma 100% segura.'
    },
    {
      pregunta: '¿Tienen política de cambios y devoluciones?',
      respuesta: 'Sí. Tienes un plazo de 30 días calendario desde la entrega para solicitar un cambio de talla o devolución, siempre y cuando la prenda no haya sido usada y conserve sus etiquetas originales.'
    },
    {
      pregunta: '¿Venden al por mayor?',
      respuesta: 'Actualmente estamos enfocados en la venta al detal para garantizar la mejor experiencia y exclusividad a nuestros clientes directos.'
    }
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in">

      {/* ── Título y Descripción ── */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 text-primary rounded-2xl mb-6">
          <HelpCircle className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl font-bold text-primary mb-4">
          Preguntas Frecuentes
        </h1>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Hemos recopilado las dudas más comunes de nuestros clientes. Si no encuentras lo que buscas, no dudes en enviarnos un mensaje.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">

        {/* ── Lista de Preguntas (Izquierda) ── */}
        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-primary mb-6 flex items-center gap-2">
            Respuestas rápidas
          </h2>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div key={index} className="bg-white border border-border rounded-xl p-6 shadow-sm hover:border-primary/30 transition-colors">
                <h3 className="font-bold text-text-primary mb-2 text-lg">
                  {faq.pregunta}
                </h3>
                <p className="text-text-secondary leading-relaxed text-sm">
                  {faq.respuesta}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Formulario de Contacto (Derecha) ── */}
        <div>
          <div className="bg-white border border-border rounded-2xl p-8 shadow-sm sticky top-28">
            <h2 className="font-display text-2xl font-bold text-primary mb-2 flex items-center gap-2">
              <MessageCircle className="w-6 h-6 text-accent" />
              Envíanos un mensaje
            </h2>
            <p className="text-text-secondary text-sm mb-8">
              ¿Necesitas ayuda con un pedido o tienes otra consulta? Escríbenos y te responderemos lo antes posible.
            </p>

            {enviado ? (
              <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-6 text-center animate-scale-in">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-lg mb-1">¡Mensaje enviado!</h3>
                <p className="text-sm">Gracias por contactarnos. Te responderemos al correo registrado muy pronto.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-primary">
                    Motivo de tu consulta <span className="text-error">*</span>
                  </label>
                  <select
                    name="motivo"
                    value={formulario.motivo}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm"
                  >
                    <option value="">Selecciona una opción...</option>
                    <option value="estado_pedido">Estado de mi pedido</option>
                    <option value="cambio_devolucion">Cambio o Devolución</option>
                    <option value="duda_producto">Duda sobre un producto/talla</option>
                    <option value="problema_pago">Problema con el pago</option>
                    <option value="otro">Otro motivo</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-primary">
                    Mensaje <span className="text-error">*</span>
                  </label>
                  <textarea
                    name="mensaje"
                    value={formulario.mensaje}
                    onChange={handleChange}
                    required
                    placeholder="Escribe aquí los detalles de tu consulta..."
                    rows={5}
                    className="w-full px-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none text-sm"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary-light text-white font-semibold py-3.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Enviar mensaje
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default PreguntasFrecuentes
