/**
 * COMPONENTE: Pie de Página (Footer)
 * Incluye la información de contacto, enlaces de interés y métodos de pago. 
 * Ofrece un cierre visual y funcional uniforme en todas las páginas.
 */
import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="bg-primary border-t border-primary-dark mt-12 text-white">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">

          {/* Información */}
          <div>
            <h4 className="font-display font-semibold text-secondary-light mb-4 text-lg">Información</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link to="/" className="hover:text-white transition-colors">Inicio</Link></li>
              <li><Link to="/catalogo" className="hover:text-white transition-colors">Catálogo</Link></li>
              <li><a href="#" className="hover:text-white transition-colors">Política de privacidad</a></li>
            </ul>
          </div>

          {/* Ayuda */}
          <div>
            <h4 className="font-display font-semibold text-secondary-light mb-4 text-lg">Ayuda</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">Preguntas frecuentes</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Envíos</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Devoluciones</a></li>
            </ul>
          </div>

          {/* Sobre nosotros */}
          <div>
            <h4 className="font-display font-semibold text-secondary-light mb-4 text-lg">Sobre nosotros</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white transition-colors">Nuestra historia</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contacto</a></li>
            </ul>
          </div>

          {/* Métodos de pago */}
          <div>
            <h4 className="font-display font-semibold text-secondary-light mb-4 text-lg">Métodos de Pago</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>Nequi</li>
              <li>Bancolombia</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-primary-light/30 mt-8 pt-6 text-center">
          <p className="text-sm text-gray-400">
            © 2026 SAMMERS-JEANS. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
