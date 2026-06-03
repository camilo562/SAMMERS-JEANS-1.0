import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, DollarSign, Package, Users, TrendingUp, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react'
import { obtenerDatosReportes } from '../../services/adminService'

function formatCOP(v) {
  return `$${Number(v).toLocaleString('es-CO')}`
}

function SkeletonCard() {
  return <div className="bg-white rounded-2xl border border-border p-6 animate-pulse h-32" />
}

function StatCard({ Icono, label, valor, color, to }) {
  const Contenedor = to ? Link : 'div'
  return (
    <Contenedor to={to} className={`bg-white rounded-2xl border border-border p-6 shadow-sm block ${to ? 'hover:shadow-md hover:-translate-y-1 transition-all' : ''}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted font-medium">{label}</p>
          <p className="text-3xl font-display font-bold text-text-primary mt-1">{valor}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icono className="w-6 h-6" />
        </div>
      </div>
    </Contenedor>
  )
}

function Reportes() {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    obtenerDatosReportes()
      .then(setDatos)
      .catch(err => {
        console.error(err)
        setError('No se pudieron cargar los reportes.')
      })
      .finally(() => setCargando(false))
  }, [])

  if (error) {
    return (
      <div className="p-12 text-center">
        <AlertCircle className="w-12 h-12 text-error mx-auto mb-3" />
        <p className="text-error font-medium">{error}</p>
      </div>
    )
  }

  // --- Helpers for Chart ---
  const maxIngresos = datos ? Math.max(...datos.ventasMensuales.map(m => m.ingresos), 1) : 1 // Avoid div by 0

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold text-primary">Reportes Financieros</h1>
        <p className="text-text-muted text-sm mt-1">Resumen mensual y análisis de ventas</p>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cargando ? (
          [1, 2, 3, 4].map(i => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              Icono={DollarSign}
              label="Ingresos Totales"
              valor={formatCOP(datos.resumen.totalVentas)}
              color="bg-green-100 text-green-600"
              to="/admin/pedidos"
            />
            <StatCard
              Icono={TrendingUp}
              label="Ingresos del Mes"
              valor={formatCOP(datos.resumen.ingresosMesActual)}
              color="bg-blue-100 text-blue-600"
              to="/admin/pedidos"
            />
            <StatCard
              Icono={Package}
              label="Unidades Vendidas"
              valor={datos.resumen.unidadesVendidas}
              color="bg-primary/10 text-primary"
              to="/admin/productos"
            />
            <StatCard
              Icono={Users}
              label="Clientes Activos"
              valor={datos.resumen.clientesActivos}
              color="bg-accent/20 text-accent"
              to="/admin/usuarios"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Gráfica de Ventas Mensuales (CSS puro) */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
            <BarChart className="w-4 h-4 text-primary" />
            <h2 className="font-display font-semibold text-primary">Ingresos Últimos 6 Meses</h2>
          </div>
          <div className="p-6 flex-1 flex flex-col justify-end min-h-[300px]">
            {cargando ? (
              <div className="w-full h-full bg-surface/50 rounded-lg animate-pulse" />
            ) : (
              <div className="relative h-64 w-full flex mt-auto">
                {/* Y-axis grid lines & labels */}
                <div className="absolute inset-0 flex flex-col justify-between text-[10px] text-text-muted font-medium pointer-events-none z-0">
                  <div className="w-full flex items-center gap-2">
                    <span className="w-12 text-right">{formatCOP(maxIngresos)}</span>
                    <div className="flex-1 border-t border-dashed border-border" />
                  </div>
                  <div className="w-full flex items-center gap-2">
                    <span className="w-12 text-right">{formatCOP(maxIngresos * 0.75)}</span>
                    <div className="flex-1 border-t border-dashed border-border" />
                  </div>
                  <div className="w-full flex items-center gap-2">
                    <span className="w-12 text-right">{formatCOP(maxIngresos * 0.5)}</span>
                    <div className="flex-1 border-t border-dashed border-border" />
                  </div>
                  <div className="w-full flex items-center gap-2">
                    <span className="w-12 text-right">{formatCOP(maxIngresos * 0.25)}</span>
                    <div className="flex-1 border-t border-dashed border-border" />
                  </div>
                  <div className="w-full flex items-center gap-2">
                    <span className="w-12 text-right">$0</span>
                    <div className="flex-1 border-t border-border" />
                  </div>
                </div>

                {/* Bars */}
                <div className="flex-1 flex items-end justify-around gap-2 sm:gap-4 pl-14 pb-5 z-10">
                  {datos.ventasMensuales.map((mes, idx) => {
                    const altura = Math.max((mes.ingresos / maxIngresos) * 100, 2)
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative h-full justify-end">
                        <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-primary text-white text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-20">
                          {formatCOP(mes.ingresos)} ({mes.cantidad} ped.)
                        </div>
                        <div 
                          className="w-full max-w-[40px] bg-primary/80 hover:bg-primary rounded-t-md shadow-sm transition-all duration-500 ease-out"
                          style={{ height: `${altura}%` }}
                        ></div>
                        <span className="absolute -bottom-5 text-xs font-medium text-text-secondary">{mes.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          {/* Top Productos */}
          <div className="bg-white rounded-2xl border border-border shadow-sm flex-1">
            <Link to="/admin/productos" className="flex items-center justify-between px-6 py-4 border-b border-border hover:bg-surface/50 transition-colors group">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-primary" />
                <h2 className="font-display font-semibold text-primary group-hover:underline">Top 5 Productos</h2>
              </div>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </Link>
            <div className="divide-y divide-border p-2">
              {cargando ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="px-4 py-3 flex justify-between animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-32" />
                    <div className="h-4 bg-gray-200 rounded w-12" />
                  </div>
                ))
              ) : datos.topProductos.length === 0 ? (
                <div className="p-6 text-center text-text-muted text-sm">
                  No hay ventas registradas.
                </div>
              ) : (
                datos.topProductos.map((prod, idx) => (
                  <div key={idx} className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface/50 rounded-lg transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-md bg-surface border border-border shrink-0 overflow-hidden">
                        {prod.imagen ? (
                          <img src={prod.imagen} alt={prod.nombre} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag className="w-4 h-4 text-text-muted" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">{prod.nombre}</p>
                        <p className="text-xs text-text-muted">{prod.unidades} unidades vendidas</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-primary">{formatCOP(prod.ingresos)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Distribución por Estados */}
          <div className="bg-white rounded-2xl border border-border shadow-sm">
            <Link to="/admin/pedidos" className="flex items-center justify-between px-6 py-4 border-b border-border hover:bg-surface/50 transition-colors group">
              <h2 className="font-display font-semibold text-primary text-sm group-hover:underline">Distribución de Pedidos</h2>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </Link>
            <div className="p-6 space-y-4">
               {cargando ? (
                  <div className="h-20 bg-gray-200 rounded animate-pulse" />
               ) : (
                 <div className="flex flex-col gap-3">
                   {datos.porEstado.map((est, idx) => {
                     const total = datos.resumen.totalPedidos || 1 // avoid division by zero
                     const porcentaje = ((est.cantidad / total) * 100).toFixed(0)
                     return (
                       <div key={idx} className="w-full">
                         <div className="flex justify-between text-xs mb-1">
                           <span className="capitalize font-medium text-text-secondary">{est.estado}</span>
                           <span className="text-text-muted">{est.cantidad} ({porcentaje}%)</span>
                         </div>
                         <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                           <div 
                             className="h-full bg-primary/60 rounded-full" 
                             style={{ width: `${porcentaje}%` }} 
                           />
                         </div>
                       </div>
                     )
                   })}
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reportes
