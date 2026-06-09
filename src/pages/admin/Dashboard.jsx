import { useEffect, useState } from 'react'
import {
  TrendingUp, Package, ShoppingBag, Users,
  Clock, CheckCircle, Truck, AlertTriangle, ArrowUpRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { obtenerMetricasDashboard } from '../../services/adminService'

const ESTADOS_BADGE = {
  pendiente: 'bg-yellow-100 text-yellow-700',
  pagado: 'bg-green-100 text-green-700',
  enviado: 'bg-indigo-100 text-indigo-700',
  entregado: 'bg-green-100 text-green-700',
  cancelado: 'bg-red-100 text-red-700',
}

function formatCOP(v) {
  return `$${Number(v).toLocaleString('es-CO')}`
}
function formatFecha(f) {
  return new Date(f).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

function StatCard({ Icono, label, valor, sub, color, to }) {
  const CardWrapper = to ? Link : 'div'
  return (
    <CardWrapper to={to} className={`block bg-white rounded-2xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow ${to ? 'hover:-translate-y-1 cursor-pointer transition-all' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted font-medium">{label}</p>
          <p className="text-3xl font-display font-bold text-text-primary mt-1">{valor}</p>
          {sub && <p className="text-xs text-text-muted mt-1">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icono className="w-6 h-6" />
        </div>
      </div>
    </CardWrapper>
  )
}

function SkeletonCard() {
  return <div className="bg-white rounded-2xl border border-border p-6 animate-pulse h-32" />
}

function Dashboard() {
  const [metricas, setMetricas] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    obtenerMetricasDashboard()
      .then(setMetricas)
      .catch(console.error)
      .finally(() => setCargando(false))
  }, [])

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary">Dashboard</h1>
        <p className="text-text-muted text-sm mt-1">Resumen general de SAMMERS-JEANS</p>
      </div>

      {/* Tarjetas métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cargando ? (
          [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              Icono={TrendingUp}
              label="Ventas Totales"
              valor={formatCOP(metricas.totalVentas)}
              sub="Todos los pedidos activos"
              color="bg-green-100 text-green-600"
              to="/admin/pedidos"
            />
            <StatCard
              Icono={ShoppingBag}
              label="Total Pedidos"
              valor={metricas.totalPedidos}
              sub={`${metricas.pedidosPendientes} pendientes · ${metricas.pedidosEnviados} enviados`}
              color="bg-blue-100 text-blue-600"
              to="/admin/pedidos"
            />
            <StatCard
              Icono={Package}
              label="Productos"
              valor={metricas.totalProductos}
              sub="En catálogo activo"
              color="bg-primary/10 text-primary"
              to="/admin/productos"
            />
            <StatCard
              Icono={Users}
              label="Clientes"
              valor={metricas.totalClientes}
              sub="Registrados en la plataforma"
              color="bg-accent/20 text-accent"
              to="/admin/usuarios"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Pedidos recientes */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-primary">Pedidos Recientes</h2>
            <a href="/admin/pedidos" className="text-xs text-primary flex items-center gap-1 hover:underline">
              Ver todos <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
          <div className="divide-y divide-border">
            {cargando ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="px-6 py-4 flex justify-between animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-40" />
                  <div className="h-4 bg-gray-200 rounded w-20" />
                </div>
              ))
            ) : metricas.pedidosRecientes.length === 0 ? (
              <div className="px-6 py-10 text-center text-text-muted text-sm">
                Aún no hay pedidos registrados.
              </div>
            ) : (
              metricas.pedidosRecientes.map(p => (
                <div key={p.id} className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-surface/50 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {p.perfiles?.nombre} {p.perfiles?.apellido}
                      <span className="text-text-muted font-normal ml-2 text-xs">
                        #{p.id.slice(0, 8).toUpperCase()}
                      </span>
                    </p>
                    <p className="text-xs text-text-muted">{formatFecha(p.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-semibold text-sm text-primary">{formatCOP(p.total)}</span>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${ESTADOS_BADGE[p.estado] || 'bg-gray-100 text-gray-600'}`}>
                      {p.estado}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stock bajo */}
        <div className="bg-white rounded-2xl border border-border shadow-sm">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h2 className="font-display font-semibold text-primary">Stock Bajo</h2>
          </div>
          <div className="divide-y divide-border">
            {cargando ? (
              [1, 2, 3].map(i => (
                <div key={i} className="px-6 py-4 animate-pulse flex justify-between">
                  <div className="h-4 bg-gray-200 rounded w-32" />
                  <div className="h-4 bg-gray-200 rounded w-8" />
                </div>
              ))
            ) : metricas.stockBajo.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm text-green-600 font-medium">
                Todo el stock está bien
              </div>
            ) : (
              metricas.stockBajo.map(v => (
                <div key={v.id} className="px-6 py-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {v.productos?.nombre}
                    </p>
                    <p className="text-xs text-text-muted">Talla {v.talla} · {v.color}</p>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0
                    ${v.stock === 0 ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-700'}`}>
                    {v.stock === 0 ? 'Agotado' : `${v.stock} und`}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
