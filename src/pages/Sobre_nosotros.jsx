/**
 * PÁGINA: Sobre Nosotros
 * Presenta la historia, valores y propósito de SAMMERS-JEANS.
 */
import { useSEO } from '../hooks/useSEO'
import { Link } from 'react-router-dom'
import { ShoppingBag, Truck, Shield, Heart, Star, Users, Package, Award } from 'lucide-react'

function SobreNosotros() {
  useSEO({
    titulo: 'Sobre Nosotros',
    descripcion: 'Conoce la historia de SAMMERS-JEANS, la tienda colombiana de pantalones con estilo, calidad y envío a todo el país.'
  })

  const valores = [
    {
      icono: <Heart className="w-7 h-7" />,
      titulo: 'Pasión por el estilo',
      descripcion: 'Cada jean que ofrecemos fue elegido pensando en tu comodidad y en que te veas increíble todos los días.'
    },
    {
      icono: <Shield className="w-7 h-7" />,
      titulo: 'Calidad garantizada',
      descripcion: 'Trabajamos solo con materiales de alta durabilidad. Si no queda perfecto, te ayudamos a resolverlo.'
    },
    {
      icono: <Truck className="w-7 h-7" />,
      titulo: 'Envío a todo Colombia',
      descripcion: 'Llevamos tus jeans hasta la puerta de tu casa, sin importar en qué rincón del país estés.'
    },
    {
      icono: <Star className="w-7 h-7" />,
      titulo: 'Tu satisfacción primero',
      descripcion: 'Nuestras reseñas verificadas y atención personalizada garantizan que tu experiencia sea excepcional.'
    }
  ]

  const estadisticas = [
    { numero: '500+', etiqueta: 'Clientes satisfechos', icono: <Users className="w-5 h-5" /> },
    { numero: '30+',  etiqueta: 'Estilos disponibles',  icono: <Package className="w-5 h-5" /> },
    { numero: '32',   etiqueta: 'Departamentos con envío', icono: <Truck className="w-5 h-5" /> },
    { numero: '100%', etiqueta: 'Pagos seguros',         icono: <Award className="w-5 h-5" /> }
  ]

  return (
    <div className="animate-fade-in">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative bg-primary overflow-hidden">
        {/* Fondo decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-72 h-72 bg-secondary rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-24 text-center">
          {/* Logo / Símbolo */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/20 border border-accent/40 rounded-2xl mb-8">
            <ShoppingBag className="w-10 h-10 text-accent" />
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Conoce <span className="text-accent">SAMMERS-JEANS</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Somos una tienda colombiana especializada en pantalones de calidad.
            Nació del amor por la moda accesible y el deseo de vestir bien
            sin complicaciones, desde cualquier ciudad del país.
          </p>
        </div>
      </section>

      {/* ── Historia ─────────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">

          {/* Texto */}
          <div>
            <span className="inline-block text-xs font-semibold tracking-widest text-accent uppercase mb-4">
              Nuestra historia
            </span>
            <h2 className="font-display text-3xl font-bold text-primary mb-6">
              Todo empezó con una idea sencilla
            </h2>
            <div className="space-y-4 text-text-secondary leading-relaxed">
              <p>
                <strong className="text-text-primary">SAMMERS-JEANS</strong> nació en Colombia
                con una misión clara: hacer que encontrar el jean perfecto sea fácil,
                rápido y confiable. Sabemos lo difícil que es comprar ropa en línea
                sin poder probársela, por eso nos enfocamos en ofrecer descripciones
                detalladas, tallas precisas y una política de atención que pone al
                cliente primero.
              </p>
              <p>
                Hoy contamos con un catálogo cuidadosamente seleccionado de estilos
                para hombre y mujer — desde jeans cargo y mom fit, hasta cortes slim
                y rectos — todos con envío nacional y pagos 100% seguros a través de
                Wompi con Nequi y Bancolombia.
              </p>
              <p>
                Seguimos creciendo con el apoyo de nuestra comunidad. Cada compra,
                cada reseña y cada compartido en redes es combustible para seguir
                mejorando.
              </p>
            </div>
          </div>

          {/* Tarjeta destacada */}
          <div className="relative">
            <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-accent/10 rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-secondary/10 rounded-full -translate-x-1/2 translate-y-1/2" />

              <div className="relative z-10">
                <p className="font-display text-5xl font-bold text-accent mb-2">2024</p>
                <p className="text-gray-300 text-sm mb-8">Año de fundación</p>

                <div className="border-t border-white/10 pt-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                    <span className="text-sm text-gray-300">Catálogo 100% online</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                    <span className="text-sm text-gray-300">Pagos con Nequi y Bancolombia</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                    <span className="text-sm text-gray-300">Envío a los 32 departamentos</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                    <span className="text-sm text-gray-300">Atención personalizada</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Estadísticas ─────────────────────────────────────────────────── */}
      <section className="bg-surface border-y border-border">
        <div className="max-w-5xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {estadisticas.map((stat) => (
              <div key={stat.etiqueta} className="text-center group">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-xl mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  {stat.icono}
                </div>
                <p className="font-display text-3xl font-bold text-primary mb-1">
                  {stat.numero}
                </p>
                <p className="text-sm text-text-secondary">{stat.etiqueta}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Valores ──────────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-widest text-accent uppercase mb-3">
            Lo que nos define
          </span>
          <h2 className="font-display text-3xl font-bold text-primary">
            Nuestros valores
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {valores.map((v) => (
            <div
              key={v.titulo}
              className="group bg-white border border-border rounded-2xl p-7 hover:border-primary hover:shadow-lg transition-all duration-300"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 bg-primary/8 text-primary rounded-xl mb-5 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                {v.icono}
              </div>
              <h3 className="font-display text-lg font-bold text-primary mb-2">
                {v.titulo}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {v.descripcion}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Final ────────────────────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-5">
            ¿Listo para encontrar tu jean ideal?
          </h2>
          <p className="text-gray-300 mb-10 text-lg">
            Explora nuestro catálogo, elige tu talla y recíbelo en casa.
            Simple, seguro y con estilo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-light text-primary font-display font-semibold px-8 py-4 rounded-xl transition-colors duration-200 shadow-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              Ver catálogo
            </Link>
            <a
              href="https://wa.me/573001234567"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-display font-semibold px-8 py-4 rounded-xl border border-white/20 transition-colors duration-200"
            >
              Contactarnos
            </a>
          </div>
        </div>
      </section>

    </div>
  )
}

export default SobreNosotros
