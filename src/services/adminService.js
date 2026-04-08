/**
 * SERVICIO: Herramientas del Administrador
 * Proporciona la lógica para el panel de control. Permite la consulta de ventas, 
 * gestión de inventario y control de perfiles administrativos. 
 * Los datos visualizados en el Dashboard se obtienen a través de estas funciones.
 */
import { supabase } from './supabaseClient'


// BLOQUE: DASHBOARD
// Genera las métricas de rendimiento: volumen de ventas, número de clientes 
// y alertas de stock bajo.

export async function obtenerMetricasDashboard() {
  const [
    { count: totalClientes },
    { count: totalProductos },
    { data: pedidos },
  ] = await Promise.all([
    supabase.from('perfiles').select('*', { count: 'exact', head: true }).eq('rol', 'cliente'),
    supabase.from('productos').select('*', { count: 'exact', head: true }),
    supabase.from('pedidos').select('id, total, estado, created_at, cliente_info, usuario_id, perfiles(nombre, apellido)').order('created_at', { ascending: false }),
  ])

  const totalVentas = pedidos?.filter(p => p.estado !== 'cancelado').reduce((acc, p) => acc + Number(p.total), 0) || 0
  const pedidosPendientes = pedidos?.filter(p => p.estado === 'pendiente').length || 0
  const pedidosPagados = pedidos?.filter(p => p.estado === 'pagado').length || 0
  const pedidosEnviados = pedidos?.filter(p => p.estado === 'enviado').length || 0

  // Stock bajo (variantes con stock <= 3)
  const { data: stockBajo } = await supabase
    .from('variantes')
    .select('*, productos(nombre)')
    .lte('stock', 3)
    .order('stock', { ascending: true })
    .limit(5)

  return {
    totalClientes: totalClientes || 0,
    totalProductos: totalProductos || 0,
    totalVentas,
    totalPedidos: pedidos?.length || 0,
    pedidosPendientes,
    pedidosPagados,
    pedidosEnviados,
    pedidosRecientes: pedidos?.slice(0, 6) || [],
    stockBajo: stockBajo || [],
  }
}


// BLOQUE: GESTIÓN DE PRODUCTOS
// Agrupa las operaciones CRUD para el catálogo. 
// La creación de un producto incluye la inserción de sus variantes (tallas/colores).

export async function obtenerTodosProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select('*, variantes(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function crearProducto(producto, variantes) {
  const { data, error } = await supabase.from('productos').insert([producto]).select().single()
  if (error) throw error

  if (variantes?.length > 0) {
    const variantesConId = variantes.map(v => ({ ...v, producto_id: data.id }))
    const { error: eVar } = await supabase.from('variantes').insert(variantesConId)
    if (eVar) throw eVar
  }
  return data
}

export async function actualizarProducto(id, producto) {
  const { data, error } = await supabase
    .from('productos').update(producto).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function eliminarProducto(id) {
  const { error } = await supabase.from('productos').delete().eq('id', id)
  if (error) throw error
}

export async function upsertVariante(variante) {
  const { data, error } = await supabase.from('variantes').upsert([variante]).select().single()
  if (error) throw error
  return data
}

export async function eliminarVariante(id) {
  const { error } = await supabase.from('variantes').delete().eq('id', id)
  if (error) throw error
}


// PEDIDOS — Visualización y cambio de estado

export async function obtenerTodosPedidos() {
  const { data, error } = await supabase
    .from('pedidos')
    .select(`
      *,
      perfiles(nombre, apellido, telefono),
      detalles_pedido(*, productos(nombre, imagen))
    `)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function actualizarEstadoPedido(id, estado) {
  const { data, error } = await supabase
    .from('pedidos').update({ estado }).eq('id', id).select().single()
  if (error) throw error
  return data
}


// USUARIOS / PERFILES

export async function obtenerTodosPerfiles() {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function actualizarRolUsuario(id, rol) {
  const { data, error } = await supabase
    .from('perfiles').update({ rol }).eq('id', id).select().single()
  if (error) throw error
  return data
}


// BLOQUE: GESTIÓN DE PROMOCIONES
// Administra las ofertas del sistema. Permite vincular promociones a 
// productos específicos o a categorías completas.

export async function obtenerPromociones() {
  const { data, error } = await supabase
    .from('promociones').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function crearPromocion(promo) {
  const { data, error } = await supabase.from('promociones').insert([promo]).select().single()
  if (error) throw error
  return data
}

export async function actualizarPromocion(id, promo) {
  const { data, error } = await supabase
    .from('promociones').update(promo).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function eliminarPromocion(id) {
  const { error } = await supabase.from('promociones').delete().eq('id', id)
  if (error) throw error
}
