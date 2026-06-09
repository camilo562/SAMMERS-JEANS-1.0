import { useEffect, useState } from 'react'
import { ShoppingBag, ChevronDown, ChevronUp, MapPin, X, CreditCard } from 'lucide-react'
import { obtenerTodosPedidos, actualizarEstadoPedido } from '../../services/adminService'

const ESTADOS = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado']
const ESTADOS_COLORS = {
  pendiente: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  pagado: 'bg-green-100 text-green-700 border-green-200',
  enviado: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  entregado: 'bg-green-100 text-green-700 border-green-200',
  cancelado: 'bg-red-100 text-red-700 border-red-200',
}

function formatCOP(v) { return `$${Number(v).toLocaleString('es-CO')}` }
function formatFecha(f) {
  return new Date(f).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function SelectorEstado({ pedidoId, estadoActual, onActualizar }) {
  const [abierto, setAbierto] = useState(false)
  const [cargando, setCargando] = useState(false)

  const cambiar = async (nuevoEstado) => {
    if (nuevoEstado === estadoActual) { setAbierto(false); return }
    setCargando(true)
    try {
      await actualizarEstadoPedido(pedidoId, nuevoEstado)
      onActualizar(pedidoId, nuevoEstado)
    } catch (e) { alert(e.message) }
    finally { setCargando(false); setAbierto(false) }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setAbierto(!abierto)}
        disabled={cargando}
        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all capitalize
          ${ESTADOS_COLORS[estadoActual]} ${cargando ? 'opacity-60' : 'hover:opacity-80 cursor-pointer'}`}
      >
        {cargando ? '...' : estadoActual}
        <ChevronDown className="w-3 h-3" />
      </button>
      {abierto && (
        <div className="absolute right-0 mt-1 z-10 bg-white border border-border rounded-xl shadow-xl py-1 min-w-[140px]">
          {ESTADOS.map(e => (
            <button key={e} onClick={() => cambiar(e)}
              className={`w-full text-left px-4 py-2 text-xs font-medium capitalize hover:bg-surface transition-colors
                ${e === estadoActual ? 'font-bold text-primary' : 'text-text-primary'}`}>
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Pedidos() {
  const [pedidos, setPedidos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [expandido, setExpandido] = useState(null)

  useEffect(() => {
    obtenerTodosPedidos()
      .then(setPedidos)
      .catch(console.error)
      .finally(() => setCargando(false))
  }, [])

  const onActualizar = (id, nuevoEstado) => {
    setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p))
  }

  const filtrados = filtroEstado === 'todos'
    ? pedidos
    : pedidos.filter(p => p.estado === filtroEstado)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary">Pedidos</h1>
        <p className="text-text-muted text-sm mt-1">{pedidos.length} pedidos en total</p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2">
        {['todos', ...ESTADOS].map(e => (
          <button key={e} onClick={() => setFiltroEstado(e)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors border
              ${filtroEstado === e
                ? 'bg-primary text-white border-primary'
                : 'bg-white text-text-secondary border-border hover:border-primary hover:text-primary'}`}>
            {e} {e !== 'todos' && `(${pedidos.filter(p => p.estado === e).length})`}
          </button>
        ))}
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        {cargando ? (
          <div className="p-8 text-center text-text-muted animate-pulse">Cargando pedidos...</div>
        ) : filtrados.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-border mx-auto mb-3" />
            <p className="text-sm text-text-muted">No hay pedidos con este estado.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtrados.map(p => {
              const isExp = expandido === p.id
              const cliente = p.perfiles
              const info = p.cliente_info || {}
              return (
                <div key={p.id}>
                  <div
                    className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 hover:bg-surface/40 transition-colors cursor-pointer"
                    onClick={() => setExpandido(isExp ? null : p.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-text-primary capitalize">
                          {cliente?.nombre} {cliente?.apellido}
                        </p>
                        <span className="text-xs text-text-muted font-mono">#{p.id.slice(0, 8).toUpperCase()}</span>
                      </div>
                      <p className="text-xs text-text-muted mt-0.5">{formatFecha(p.created_at)}</p>
                      {info.ciudad && (
                        <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {info.ciudad}, {info.departamento}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-primary">{formatCOP(p.total)}</span>
                      <div onClick={e => e.stopPropagation()}>
                        <SelectorEstado
                          pedidoId={p.id}
                          estadoActual={p.estado}
                          onActualizar={onActualizar}
                        />
                      </div>
                      {isExp ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
                    </div>
                  </div>
                  {isExp && (
                    <div className="px-5 pb-5 bg-surface/30 border-t border-border space-y-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-text-muted pt-3">Productos del pedido</p>
                      <div className="space-y-2">
                        {p.detalles_pedido?.map((d, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <div className="w-10 h-12 rounded-lg overflow-hidden bg-white border border-border shrink-0">
                              {d.productos?.imagen
                                ? <img src={d.productos.imagen} alt={d.productos.nombre} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center bg-surface">
                                  <ShoppingBag className="w-4 h-4 text-border" />
                                </div>}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-text-primary">{d.productos?.nombre}</p>
                              <p className="text-xs text-text-muted">
                                Talla: {d.variante_info?.talla}
                                {d.variante_info?.color && ` · ${d.variante_info.color}`}
                                {' · '}x{d.cantidad}
                              </p>
                            </div>
                            <span className="text-sm font-bold text-primary">
                              {formatCOP(d.precio_unitario * d.cantidad)}
                            </span>
                          </div>
                        ))}
                      </div>
                      {info.direccion_envio && (
                        <div className="bg-white rounded-xl border border-border p-3 text-xs text-text-secondary">
                          <p className="font-semibold mb-1 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-primary" /> Dirección de envío
                          </p>
                          <p>{info.direccion_envio}, {info.ciudad}, {info.departamento}</p>
                        </div>
                      )}

                      {p.wompi_transaction_id && (
                        <div className="bg-white rounded-xl border border-border p-3 text-xs text-text-secondary">
                          <p className="font-semibold mb-2 flex items-center gap-1 text-primary">
                            <CreditCard className="w-3.5 h-3.5" /> Información de Pago (Wompi)
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-text-muted">Método:</span>
                              <p className="font-medium uppercase">{p.wompi_payment_method || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="text-text-muted">Estado Wompi:</span>
                              <p className="font-medium uppercase">{p.wompi_estado || 'N/A'}</p>
                            </div>
                            <div>
                              <span className="text-text-muted">ID Transacción:</span>
                              <p className="font-mono text-[10px] break-all">{p.wompi_transaction_id}</p>
                            </div>
                            <div>
                              <span className="text-text-muted">Referencia:</span>
                              <p className="font-mono text-[10px] break-all">{p.wompi_referencia}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default Pedidos
