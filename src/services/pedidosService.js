/**
 * SERVICIO: Gestión de Ventas
 * Maneja el registro de nuevos pedidos en la base de datos. 
 * Organiza la información del encabezado del pedido y el desglose 
 * de los artículos comprados en la tabla de detalles.
 */
import { supabase } from './supabaseClient'

// Registra una nueva transacción de venta incluyendo los detalles del envío.
// Devuelve el objeto del pedido tras el registro exitoso.
export async function crearPedido({ usuarioId, items, datosEnvio, subtotal, costoEnvio }) {
  const total = subtotal + costoEnvio

  // Inserta el registro principal del pedido
  const { data: pedido, error: errorPedido } = await supabase
    .from('pedidos')
    .insert([
      {
        usuario_id: usuarioId,
        estado: 'pendiente',
        total,
        cliente_info: {
          direccion_envio: `${datosEnvio.direccion}, ${datosEnvio.detalles || ''}`.trim(),
          ciudad: datosEnvio.ciudad,
          departamento: datosEnvio.departamento,
          costo_envio: costoEnvio
        }
      }
    ])
    .select()
    .single()

  if (errorPedido) throw errorPedido

  // Prepara los items para insertar en detalles_pedido
  const itemsParaInsertar = items.map(item => ({
    pedido_id: pedido.id,
    producto_id: item.id,
    cantidad: item.cantidad,
    precio_unitario: Number(item.precio),
    variante_info: {
      talla: item.talla,
      color: item.color
    }
  }))

  const { error: errorItems } = await supabase
    .from('detalles_pedido')
    .insert(itemsParaInsertar)

  if (errorItems) throw errorItems

  return pedido
}

// Recupera la lista histórica de compras asociadas a un ID de usuario.
export async function obtenerPedidosUsuario(usuarioId) {
  const { data, error } = await supabase
    .from('pedidos')
    .select(`
      *,
      detalles_pedido (
        *,
        productos (nombre, imagen)
      )
    `)
    .eq('usuario_id', usuarioId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}
