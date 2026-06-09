/**
 * SERVICIO: Sistema de Reseñas
 * Gestiona las opiniones y calificaciones que los clientes dejan sobre los jeans.
 * Las reseñas son públicas (cualquiera puede verlas), pero solo los usuarios
 * autenticados pueden crearlas, y solo el autor puede editarlas o eliminarlas.
 * 
 * En la base de datos existe un TRIGGER (trigger_calificacion_resena) que
 * actualiza automáticamente los campos calificacion y resenas en la tabla
 * productos cada vez que se inserta, modifica o elimina una reseña.
 */
import { supabase } from './supabaseClient'

/**
 * Obtiene todas las reseñas de un producto, incluyendo el nombre del autor.
 * El JOIN a "perfiles" nos permite mostrar el nombre sin exponer el email.
 * Las reseñas vienen ordenadas de más reciente a más antigua.
 * 
 * @param {string} productoId - UUID del producto
 * @returns {Promise<Array>} - Lista de reseñas con datos del autor
 */
export async function obtenerResenasPorProducto(productoId) {
  // 1. Obtener las reseñas sin join (evita error de FK faltante)
  const { data: resenas, error } = await supabase
    .from('resenas')
    .select('id, calificacion, comentario, fecha, usuario_id')
    .eq('producto_id', productoId)
    .order('fecha', { ascending: false })

  if (error) throw error
  if (!resenas || resenas.length === 0) return []

  // 2. Obtener los perfiles de los autores en una segunda consulta
  const usuarioIds = [...new Set(resenas.map(r => r.usuario_id))]
  const { data: perfiles } = await supabase
    .from('perfiles')
    .select('id, nombre, apellido')
    .in('id', usuarioIds)

  // 3. Combinar: agregar nombre del autor a cada reseña
  const perfilesMap = Object.fromEntries((perfiles || []).map(p => [p.id, p]))
  return resenas.map(resena => ({
    ...resena,
    perfiles: perfilesMap[resena.usuario_id] || { nombre: 'Usuario', apellido: '' }
  }))
}

/**
 * Verifica si el usuario ya dejó una reseña para este producto.
 * Usado para evitar reseñas duplicadas y para decidir si mostrar
 * el formulario o la opción de "ya reseñaste este producto".
 * 
 * @param {string} productoId
 * @param {string} usuarioId
 * @returns {Promise<object|null>} La reseña existente o null
 */
export async function obtenerMiResena(productoId, usuarioId) {
  const { data, error } = await supabase
    .from('resenas')
    .select('id, calificacion, comentario')
    .eq('producto_id', productoId)
    .eq('usuario_id', usuarioId)
    .maybeSingle() // Retorna null en lugar de error si no hay resultado

  if (error) throw error
  return data
}

/**
 * Crea una nueva reseña para un producto.
 * 
 * @param {object} resena
 * @param {string} resena.producto_id
 * @param {string} resena.usuario_id
 * @param {number} resena.calificacion - Número entre 1 y 5
 * @param {string} [resena.comentario] - Texto opcional
 * @returns {Promise<object>} La reseña creada
 */
export async function crearResena({ producto_id, usuario_id, calificacion, comentario }) {
  const { data, error } = await supabase
    .from('resenas')
    .insert([{ producto_id, usuario_id, calificacion, comentario: comentario || null }])
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Elimina la reseña de un usuario para un producto.
 * RLS garantiza que solo el autor puede eliminar su propia reseña.
 * 
 * @param {string} resenaId - UUID de la reseña
 */
export async function eliminarResena(resenaId) {
  const { error } = await supabase
    .from('resenas')
    .delete()
    .eq('id', resenaId)

  if (error) throw error
}

/**
 * Verifica si un usuario ha comprado un producto específico.
 * 
 * IMPORTANTE: Esta verificación es solo para mejorar la UX (mostrar
 * un mensaje amigable antes de intentar insertar). La validación real
 * y definitiva ocurre en la base de datos mediante la política RLS
 * "Solo compradores pueden reseñar", que no puede ser saltada.
 * 
 * Considera que el usuario compró el producto si tiene al menos un
 * pedido con estado pagado, enviado o entregado que lo contenga.
 * 
 * @param {string} productoId
 * @param {string} usuarioId
 * @returns {Promise<boolean>}
 */
export async function verificarCompraProducto(productoId, usuarioId) {
  const { data, error } = await supabase
    .from('pedidos')
    .select(`
      id,
      estado,
      detalles_pedido!inner (producto_id)
    `)
    .eq('usuario_id', usuarioId)
    .in('estado', ['pagado', 'enviado', 'entregado'])
    .eq('detalles_pedido.producto_id', productoId)
    .limit(1)

  if (error) {
    console.error('Error verificando compra:', error)
    return false
  }

  return data && data.length > 0
}

