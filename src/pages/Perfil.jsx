import { useState, useEffect } from 'react'
import {
  User, Mail, Phone, CreditCard, LogOut,
  ShoppingBag, Package, MapPin, ChevronDown, ChevronUp,
  Clock, CheckCircle, Truck, PackageCheck, XCircle,
  Edit2, Save, X
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { cerrarSesion, actualizarPerfil } from '../services/authService'
import { obtenerPedidosUsuario } from '../services/pedidosService'
import { useSEO } from '../hooks/useSEO'

// --- Helpers ---
const ESTADOS = {
  pendiente:  { label: 'Pendiente',  color: 'bg-yellow-100 text-yellow-700 border-yellow-200', Icono: Clock },
  pagado:     { label: 'Pagado',     color: 'bg-green-100 text-green-700 border-green-200',       Icono: CheckCircle },
  enviado:    { label: 'Enviado',    color: 'bg-indigo-100 text-indigo-700 border-indigo-200', Icono: Truck },
  entregado:  { label: 'Entregado', color: 'bg-green-100 text-green-700 border-green-200',    Icono: PackageCheck },
  cancelado:  { label: 'Cancelado', color: 'bg-red-100 text-red-700 border-red-200',          Icono: XCircle },
}

function BadgeEstado({ estado }) {
  const cfg = ESTADOS[estado] || ESTADOS['pendiente']
  const { Icono } = cfg
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${cfg.color}`}>
      <Icono className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  )
}

function formatearFecha(fechaStr) {
  return new Date(fechaStr).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

function formatearPrecio(valor) {
  return `$ ${Number(valor).toLocaleString('es-CO')} COP`
}

// --- Skeleton ---
function SkeletonPedido() {
  return (
    <div className="bg-white border border-border rounded-xl p-5 shadow-sm animate-pulse space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-4 bg-gray-200 rounded w-32" />
        <div className="h-6 bg-gray-200 rounded-full w-24" />
      </div>
      <div className="h-3 bg-gray-200 rounded w-48" />
      <div className="flex gap-3 mt-2">
        <div className="w-12 h-14 bg-gray-200 rounded-lg" />
        <div className="w-12 h-14 bg-gray-200 rounded-lg" />
      </div>
      <div className="flex justify-between mt-2">
        <div className="h-4 bg-gray-200 rounded w-24" />
        <div className="h-4 bg-gray-200 rounded w-28" />
      </div>
    </div>
  )
}

// --- Tarjeta de Pedido ---
function TarjetaPedido({ pedido }) {
  const [expandido, setExpandido] = useState(false)
  const { cliente_info, detalles_pedido } = pedido

  return (
    <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden transition-all">
      {/* Encabezado de la tarjeta */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 cursor-pointer hover:bg-surface/50 transition-colors"
        onClick={() => setExpandido(prev => !prev)}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Package className="w-4 h-4 text-primary shrink-0" />
            <span className="text-xs text-text-muted font-mono">
              #{pedido.id.slice(0, 8).toUpperCase()}
            </span>
            <BadgeEstado estado={pedido.estado} />
          </div>
          <p className="text-sm text-text-secondary">
            {formatearFecha(pedido.created_at)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-bold text-primary text-lg">
            {formatearPrecio(pedido.total)}
          </span>
          {expandido
            ? <ChevronUp className="w-5 h-5 text-text-muted" />
            : <ChevronDown className="w-5 h-5 text-text-muted" />}
        </div>
      </div>

      {/* Detalle expandible */}
      {expandido && (
        <div className="border-t border-border px-5 pb-5 pt-4 space-y-4 animate-fade-in">

          {/* Productos */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Productos
            </h4>
            {detalles_pedido?.map((detalle, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="w-12 h-14 rounded-lg overflow-hidden bg-surface border border-border shrink-0">
                  {detalle.productos?.imagen
                    ? <img
                        src={detalle.productos.imagen}
                        alt={detalle.productos.nombre}
                        className="w-full h-full object-cover"
                      />
                    : <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-border" />
                      </div>
                  }
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-text-primary line-clamp-1">
                    {detalle.productos?.nombre || 'Producto'}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    Talla: <span className="font-medium">{detalle.variante_info?.talla}</span>
                    {detalle.variante_info?.color && (
                      <> · Color: <span className="font-medium capitalize">{detalle.variante_info.color}</span></>
                    )}
                  </p>
                  <p className="text-xs text-text-muted">
                    Cant: {detalle.cantidad} · {formatearPrecio(detalle.precio_unitario * detalle.cantidad)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Dirección de envío */}
          {cliente_info && (
            <div className="bg-surface rounded-lg p-3 flex gap-2">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-text-secondary">Dirección de envío</p>
                <p className="text-sm text-text-primary">
                  {cliente_info.direccion_envio}
                </p>
                <p className="text-xs text-text-muted">
                  {cliente_info.ciudad}, {cliente_info.departamento}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// --- Componente principal Perfil ---
function Perfil() {
  // SEO: Título de la página de perfil
  useSEO({
    titulo: 'Mi Perfil',
    descripcion: 'Gestiona tu información personal y revisa el historial de tus pedidos en SAMMERS-JEANS.'
  })

  const { usuario, perfil, setPerfil } = useAuth()
  const navigate = useNavigate()

  const [tabActiva, setTabActiva] = useState('datos')
  const [pedidos, setPedidos] = useState([])
  
  // Estados para edición
  const [editando, setEditando] = useState(false)
  const [cargandoUpdate, setCargandoUpdate] = useState(false)
  const [errorUpdate, setErrorUpdate] = useState('')
  const [errores, setErrores] = useState({})
  const [formData, setFormData] = useState({
    nombre: perfil?.nombre || '',
    apellido: perfil?.apellido || '',
    tipo_documento: perfil?.tipo_documento || 'CC',
    numero_documento: perfil?.numero_documento || '',
    telefono: perfil?.telefono || ''
  })

  // Actualiza los formData si el perfil cambia en el contexto (ej. al cargar)
  useEffect(() => {
    if (perfil && !editando) {
      setFormData({
        nombre: perfil.nombre || '',
        apellido: perfil.apellido || '',
        tipo_documento: perfil.tipo_documento || 'CC',
        numero_documento: perfil.numero_documento || '',
        telefono: perfil.telefono || ''
      })
    }
  }, [perfil, editando])

  const handleEditClick = () => {
    setErrores({})
    setErrorUpdate('')
    setEditando(true)
  }

  const handleCancelEdit = () => {
    // Restaurar valores originales
    if (perfil) {
      setFormData({
        nombre: perfil.nombre || '',
        apellido: perfil.apellido || '',
        tipo_documento: perfil.tipo_documento || 'CC',
        numero_documento: perfil.numero_documento || '',
        telefono: perfil.telefono || ''
      })
    }
    setErrores({})
    setErrorUpdate('')
    setEditando(false)
  }

  const validarEdicion = () => {
    const nuevosErrores = {}
    if (!formData.nombre.trim()) nuevosErrores.nombre = 'El nombre es obligatorio'
    if (!formData.apellido.trim()) nuevosErrores.apellido = 'El apellido es obligatorio'
    
    if (!formData.numero_documento.trim()) {
      nuevosErrores.numero_documento = 'Obligatorio'
    } else if (!/^\d{8,10}$/.test(formData.numero_documento)) {
      nuevosErrores.numero_documento = 'Debe tener entre 8 y 10 dígitos'
    }

    if (!formData.telefono.trim()) {
      nuevosErrores.telefono = 'Obligatorio'
    } else if (!/^3\d{9}$/.test(formData.telefono)) {
      nuevosErrores.telefono = '10 dígitos, iniciar con 3'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleGuardarEdicion = async (e) => {
    e.preventDefault()
    if (!validarEdicion()) return

    setCargandoUpdate(true)
    setErrorUpdate('')
    try {
      const perfilActualizado = await actualizarPerfil(usuario.id, formData)
      setPerfil(perfilActualizado)
      setEditando(false)
    } catch (error) {
      console.error('Error actualizando perfil:', error)
      setErrorUpdate('No se pudieron guardar los cambios.')
    } finally {
      setCargandoUpdate(false)
    }
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errores[name]) setErrores(prev => ({ ...prev, [name]: null }))
  }
  const [cargandoPedidos, setCargandoPedidos] = useState(false)
  const [errorPedidos, setErrorPedidos] = useState(null)

  const handleLogout = async () => {
    try {
      await cerrarSesion()
      navigate('/login')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  // Cargar pedidos al cambiar a esa pestaña
  useEffect(() => {
    if (tabActiva === 'pedidos' && usuario) {
      setCargandoPedidos(true)
      setErrorPedidos(null)
      obtenerPedidosUsuario(usuario.id)
        .then(data => setPedidos(data || []))
        .catch(err => {
          console.error(err)
          setErrorPedidos('No se pudieron cargar tus pedidos. Intenta de nuevo.')
        })
        .finally(() => setCargandoPedidos(false))
    }
  }, [tabActiva, usuario])

  if (!usuario) {
    navigate('/login')
    return null
  }

  const TABS = [
    { id: 'datos',   label: 'Datos Personales', Icono: User },
    { id: 'pedidos', label: 'Mis Pedidos',       Icono: ShoppingBag },
  ]

  return (
    <section className="max-w-3xl mx-auto px-4 py-12 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-primary mb-8">Mi Perfil</h1>

      <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden">
        {/* Encabezado con avatar */}
        <div className="gradient-primary p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-white font-display font-bold text-xl capitalize">
              {perfil?.nombre} {perfil?.apellido}
            </h2>
            <p className="text-white/70 text-sm">{usuario?.email}</p>
          </div>
        </div>

        {/* Pestañas de navegación */}
        <div className="flex border-b border-border">
          {TABS.map(({ id, label, Icono }) => (
            <button
              key={id}
              onClick={() => setTabActiva(id)}
              className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium transition-all border-b-2 -mb-px
                ${tabActiva === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text-muted hover:text-text-secondary'}`}
            >
              <Icono className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ——— TAB: Datos Personales ——— */}
        {tabActiva === 'datos' && (
          <div className="p-6 space-y-6">
            {errorUpdate && (
              <div className="bg-error/10 border border-error/30 text-error rounded-lg p-3 text-sm">
                {errorUpdate}
              </div>
            )}

            {!editando ? (
              <>
                <div className="mb-4">
                  <h3 className="font-semibold text-text-primary">Información de contacto</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { Icono: User,       label: 'Nombre completo',    valor: `${perfil?.nombre || ''} ${perfil?.apellido || ''}`, extra: 'capitalize' },
                    { Icono: Mail,       label: 'Correo electrónico', valor: usuario?.email },
                    { Icono: CreditCard, label: 'Documento',          valor: `${perfil?.tipo_documento || ''} ${perfil?.numero_documento || ''}`, extra: '' },
                    { Icono: Phone,      label: 'Teléfono',           valor: perfil?.telefono },
                  ].map(({ Icono, label, valor, extra }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center shrink-0">
                        <Icono className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-text-muted">{label}</p>
                        <p className={`text-sm font-medium text-text-primary ${extra}`}>{valor}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 mt-6">
                  <button
                    onClick={handleEditClick}
                    className="flex items-center gap-2 w-full justify-center px-4 py-2 border border-primary/30
                               text-primary rounded-lg hover:bg-primary/5 transition-colors text-sm font-medium"
                  >
                    <Edit2 className="w-4 h-4" />
                    Editar Datos Personales
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full justify-center px-4 py-2 border border-error/30
                               text-error rounded-lg hover:bg-error/5 transition-colors text-sm font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar Sesión
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleGuardarEdicion} className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-text-primary">Editar Información</h3>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="p-1 text-text-muted hover:text-text-primary transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">Nombre</label>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleFormChange}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                        errores.nombre ? 'border-error focus:border-error focus:ring-error/30' : 'border-border focus:border-primary focus:ring-primary/30'
                      }`}
                    />
                    {errores.nombre && <p className="text-error text-xs mt-1">{errores.nombre}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-1">Apellido</label>
                    <input
                      type="text"
                      name="apellido"
                      value={formData.apellido}
                      onChange={handleFormChange}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                        errores.apellido ? 'border-error focus:border-error focus:ring-error/30' : 'border-border focus:border-primary focus:ring-primary/30'
                      }`}
                    />
                    {errores.apellido && <p className="text-error text-xs mt-1">{errores.apellido}</p>}
                  </div>

                  <div className="grid grid-cols-[80px_1fr] gap-2 sm:col-span-2">
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">Tipo</label>
                      <select
                        name="tipo_documento"
                        value={formData.tipo_documento}
                        onChange={handleFormChange}
                        className="w-full px-2 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 bg-white"
                      >
                        <option value="CC">CC</option>
                        <option value="TI">TI</option>
                        <option value="CE">CE</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-1">Documento</label>
                      <input
                        type="text"
                        name="numero_documento"
                        value={formData.numero_documento}
                        onChange={handleFormChange}
                        className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                          errores.numero_documento ? 'border-error focus:border-error focus:ring-error/30' : 'border-border focus:border-primary focus:ring-primary/30'
                        }`}
                      />
                      {errores.numero_documento && <p className="text-error text-xs mt-1">{errores.numero_documento}</p>}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-text-secondary mb-1">Teléfono</label>
                    <input
                      type="tel"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleFormChange}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-1 transition-all ${
                        errores.telefono ? 'border-error focus:border-error focus:ring-error/30' : 'border-border focus:border-primary focus:ring-primary/30'
                      }`}
                    />
                    {errores.telefono && <p className="text-error text-xs mt-1">{errores.telefono}</p>}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="flex-1 py-2 px-4 border border-border rounded-lg text-sm font-medium text-text-secondary hover:bg-surface transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={cargandoUpdate}
                    className="flex-1 py-2 px-4 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-light transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {cargandoUpdate ? 'Guardando...' : (
                      <><Save className="w-4 h-4" /> Guardar</>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ——— TAB: Mis Pedidos ——— */}
        {tabActiva === 'pedidos' && (
          <div className="p-6 space-y-4">
            {cargandoPedidos && (
              <>
                <SkeletonPedido />
                <SkeletonPedido />
                <SkeletonPedido />
              </>
            )}

            {!cargandoPedidos && errorPedidos && (
              <div className="text-center py-10">
                <XCircle className="w-10 h-10 text-error mx-auto mb-3" />
                <p className="text-sm text-error font-medium">{errorPedidos}</p>
                <button
                  onClick={() => setTabActiva('pedidos')} // re-trigger useEffect
                  className="mt-3 text-xs text-primary hover:underline"
                >
                  Reintentar
                </button>
              </div>
            )}

            {!cargandoPedidos && !errorPedidos && pedidos.length === 0 && (
              <div className="text-center py-14">
                <ShoppingBag className="w-12 h-12 text-border mx-auto mb-4" />
                <h3 className="font-display font-semibold text-text-primary">
                  Aún no tienes pedidos
                </h3>
                <p className="text-sm text-text-muted mt-1">
                  Tus compras aparecerán aquí una vez que hagas tu primer pedido.
                </p>
                <button
                  onClick={() => navigate('/catalogo')}
                  className="mt-5 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-medium
                             hover:bg-primary-light transition-colors"
                >
                  Ver catálogo
                </button>
              </div>
            )}

            {!cargandoPedidos && !errorPedidos && pedidos.length > 0 && (
              <div className="space-y-4">
                <p className="text-sm text-text-muted">
                  {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'} registrados
                </p>
                {pedidos.map(pedido => (
                  <TarjetaPedido key={pedido.id} pedido={pedido} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default Perfil
