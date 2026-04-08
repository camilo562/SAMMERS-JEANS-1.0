/**
 * SERVICIO: Consultas del Catálogo
 * Se encarga de la comunicación con la base de datos para obtener los productos. 
 * Es el enlace necesario para mostrar los artículos disponibles en la tienda.
 */
import { supabase } from './supabaseClient'

// Esta función trae la lista completa para mostrarla en la página principal.
export async function obtenerProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select('*')
    .order('created_at', { ascending: false })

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
