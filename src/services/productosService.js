/**
 * SERVICIO: Consultas del Catálogo
 * Se encarga de la comunicación con la base de datos para obtener los productos. 
 * Es el enlace necesario para mostrar los artículos disponibles en la tienda.
 */
import { supabase } from './supabaseClient'

/**
 * Trae los productos del catálogo. Si se pasa un término de búsqueda,
 * filtra por nombre o categoría usando ilike (insensible a mayúsculas).
 * @param {string} busqueda - Término de búsqueda (opcional)
 */
export async function obtenerProductos(busqueda = '') {
  let query = supabase
    .from('productos')
    .select('*, variantes(*)')
    .order('created_at', { ascending: false })

  if (busqueda.trim()) {
    // Busca coincidencias parciales en nombre o categoría
    query = query.or(
      `nombre.ilike.%${busqueda.trim()}%,categoria.ilike.%${busqueda.trim()}%`
    )
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

// Busca un solo Jean por su ID. Incluye las "variantes" 
// (tallas y colores disponibles) para la selección del cliente.
export async function obtenerProductoPorId(id) {
  const { data: producto, error: errorProducto } = await supabase
    .from('productos')
    .select('*')
    .eq('id', id)
    .single()

  if (errorProducto) throw errorProducto

  const { data: variantes, error: errorVariantes } = await supabase
    .from('variantes')
    .select('*')
    .eq('producto_id', id)

  if (errorVariantes) throw errorVariantes

  return { ...producto, variantes }
}
