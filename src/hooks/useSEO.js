/**
 * HOOK: useSEO
 * Permite que cada página controle de forma independiente el título
 * de la pestaña del navegador y la meta descripción del sitio.
 *
 * IMPORTANCIA DEL SEO:
 * - El <title> es el texto que aparece en la pestaña del navegador
 *   y es lo que Google usa como título en los resultados de búsqueda.
 * - La <meta description> es el resumen que Google muestra debajo
 *   del título en los resultados. No afecta el ranking directamente,
 *   pero sí la tasa de clics (CTR).
 *
 * CÓMO FUNCIONA:
 * React no toca el <head> del documento HTML directamente.
 * Este hook usa el DOM de forma manual para modificar esos elementos.
 * Se asegura de LIMPIAR los cambios cuando el componente se desmonta
 * (gracias a la función de retorno del useEffect), para no dejar
 * metadatos "huérfanos" de páginas anteriores.
 *
 * USO:
 * import { useSEO } from '../hooks/useSEO'
 *
 * useSEO({
 *   titulo: 'Jean Baggy Azul',
 *   descripcion: 'Encuentra el mejor jean baggy en Colombia...',
 * })
 */
import { useEffect } from 'react'

const NOMBRE_SITIO = 'SAMMERS-JEANS'
const DESCRIPCION_DEFECTO = 'Tu tienda de jeans en Colombia. Encuentra los mejores estilos: baggy, slim, cargo y más. Envíos a todo el país.'

/**
 * @param {object} params
 * @param {string} [params.titulo] - Título de la página (sin el nombre del sitio)
 * @param {string} [params.descripcion] - Descripción para el meta tag
 */
export function useSEO({ titulo, descripcion } = {}) {
  useEffect(() => {
    // --- TÍTULO ---
    // Formato final: "Nombre de Página | SAMMERS-JEANS"
    // Si no hay título específico, solo muestra el nombre del sitio
    const tituloFinal = titulo
      ? `${titulo} | ${NOMBRE_SITIO}`
      : NOMBRE_SITIO

    const tituloAnterior = document.title
    document.title = tituloFinal

    // --- META DESCRIPCIÓN ---
    // Busca el tag existente para no crear duplicados en cada render
    let metaDesc = document.querySelector('meta[name="description"]')

    if (!metaDesc) {
      // Si no existe (ej: primer render), lo creamos e insertamos en el <head>
      metaDesc = document.createElement('meta')
      metaDesc.setAttribute('name', 'description')
      document.head.appendChild(metaDesc)
    }

    const descripcionAnterior = metaDesc.getAttribute('content')
    metaDesc.setAttribute('content', descripcion || DESCRIPCION_DEFECTO)

    // LIMPIEZA: Al salir de la página, restaurar los valores anteriores.
    // Esto previene que el título de una página se quede "pegado"
    // al navegar a otra que no use este hook.
    return () => {
      document.title = tituloAnterior
      if (metaDesc) {
        metaDesc.setAttribute('content', descripcionAnterior || DESCRIPCION_DEFECTO)
      }
    }
  }, [titulo, descripcion]) // Se re-ejecuta solo si cambian los valores
}
