/**
 * SERVICIO: El Motor de Ofertas
 * Determina si un producto cuenta con alguna rebaja aplicada. 
 * El sistema otorga prioridad a las ofertas específicas por producto; 
 * si no existen, verifica si la categoría completa tiene descuento.
 */
import { supabase } from './supabaseClient'

/**
 * Trae todas las promociones que están activas y vigentes (por fecha)
 */
export async function filtrarPromocionesVigentes() {
  const hoy = new Date().toISOString().split('T')[0]
  
  const { data, error } = await supabase
    .from('promociones')
    .select('*')
    .eq('activa', true)
    .lte('fecha_inicio', hoy) // El descuento ya está en vigor
    .gte('fecha_fin', hoy)    // La oferta no ha caducado

  if (error) {
    console.error('Error cargando promociones:', error)
    return []
  }
  return data
}

/**
 * Calcula el mejor descuento aplicable a un producto específico
 * Prioridad: Producto ID > Categoría
 */
export function obtenerMejorDescuento(producto, promociones) {
  if (!promociones || promociones.length === 0) return null

  // 1. Buscar promo específica para este producto
  const promoEspecifica = promociones.find(p => p.producto_id === producto.id)
  if (promoEspecifica) return promoEspecifica

  // 2. Si no hay una para el Jean específico, miramos si hay una para toda su Categoría
  const promoCategoria = promociones.find(p => 
    p.categoria?.toLowerCase() === producto.categoria?.toLowerCase() && !p.producto_id
  )
  
  return promoCategoria || null
}

/**
 * Calcula el precio final aplicando el descuento si existe
 */
export function calcularPrecioFinal(producto, promociones) {
  const promo = obtenerMejorDescuento(producto, promociones)
  if (!promo) return { precioFinal: Number(producto.precio), descuento: 0, precioAnterior: null }

  const descuento = (Number(producto.precio) * promo.descuento_porcentaje) / 100
  return {
    precioFinal: Number(producto.precio) - descuento,
    descuento: promo.descuento_porcentaje,
    precioAnterior: Number(producto.precio),
    nombrePromo: promo.nombre
  }
}
