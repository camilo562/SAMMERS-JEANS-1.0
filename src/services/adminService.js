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


// BLOQUE: REPORTES
// Genera el reporte de rendimiento del negocio para el administrador.
// Consolida datos de ventas, productos y clientes en un solo objeto.

/**
 * Recopila y procesa todos los datos necesarios para el módulo de reportes:
 * - Resumen general (ventas totales, ingresos del mes, clientes activos)
 * - Ventas mensuales de los últimos 6 meses para la gráfica de barras
 * - Top 5 productos más vendidos por cantidad de unidades
 * - Distribución de pedidos por estado
 */
export async function obtenerDatosReportes() {
  const [
    { data: pedidos },
    { data: detalles },
  ] = await Promise.all([
    supabase
      .from('pedidos')
      .select('id, total, estado, created_at, usuario_id')
      .order('created_at', { ascending: true }),
    supabase
      .from('detalles_pedido')
      .select('cantidad, precio_unitario, productos(nombre, imagen)'),
  ])

  const pedidosActivos = pedidos?.filter(p => p.estado !== 'cancelado') || []

  // --- Ventas mensuales: últimos 6 meses ---
  const ahora = new Date()
  const ventasMensuales = Array.from({ length: 6 }, (_, i) => {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - (5 - i), 1)
    const year = fecha.getFullYear()
    const month = fecha.getMonth()
    const label = fecha.toLocaleDateString('es-CO', { month: 'short' })
    const pedidosMes = pedidosActivos.filter(p => {
      const d = new Date(p.created_at)
      return d.getFullYear() === year && d.getMonth() === month
    })
    return {
      label: label.charAt(0).toUpperCase() + label.slice(1),
      ingresos: pedidosMes.reduce((acc, p) => acc + Number(p.total), 0),
      cantidad: pedidosMes.length,
    }
  })

  // --- Top 5 productos por unidades vendidas ---
  const mapaProductos = {}
  detalles?.forEach(d => {
    const nombre = d.productos?.nombre || 'Producto eliminado'
    const imagen = d.productos?.imagen || ''
    if (!mapaProductos[nombre]) {
      mapaProductos[nombre] = { nombre, imagen, unidades: 0, ingresos: 0 }
    }
    mapaProductos[nombre].unidades += d.cantidad
    mapaProductos[nombre].ingresos += d.cantidad * Number(d.precio_unitario)
  })
  const topProductos = Object.values(mapaProductos)
    .sort((a, b) => b.unidades - a.unidades)
    .slice(0, 5)

  // --- Distribución por estado ---
  const ESTADOS_LISTA = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado']
  const porEstado = ESTADOS_LISTA.map(estado => ({
    estado,
    cantidad: pedidos?.filter(p => p.estado === estado).length || 0,
  }))

  // --- Ingresos del mes actual ---
  const ingresosMesActual = pedidosActivos
    .filter(p => {
      const d = new Date(p.created_at)
      return d.getFullYear() === ahora.getFullYear() && d.getMonth() === ahora.getMonth()
    })
    .reduce((acc, p) => acc + Number(p.total), 0)

  // --- Clientes únicos con al menos un pedido activo ---
  const clientesActivos = new Set(pedidosActivos.map(p => p.usuario_id)).size

  // --- Unidades totales vendidas ---
  const unidadesVendidas = detalles?.reduce((acc, d) => acc + d.cantidad, 0) || 0

  return {
    resumen: {
      totalVentas: pedidosActivos.reduce((acc, p) => acc + Number(p.total), 0),
      ingresosMesActual,
      totalPedidos: pedidosActivos.length,
      clientesActivos,
      unidadesVendidas,
    },
    ventasMensuales,
    topProductos,
    porEstado,
  }
}
