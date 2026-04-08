/**
 * ADMIN: Gestión de Promociones
 * Herramienta para la creación y administración de ofertas. 
 * Permite aplicar descuentos a una categoría completa o a un Jean específico. 
 * Incluye gestión de vigencia por fechas.
 */
import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Tag, X, ToggleLeft, ToggleRight } from 'lucide-react'
import {
  obtenerPromociones, crearPromocion,
  actualizarPromocion, eliminarPromocion,
  obtenerTodosProductos
} from '../../services/adminService'

const CATEGORIAS = ['Baggy', 'Skinny', 'Slim', 'Regular', 'Wide Leg', 'Cargo', 'Todos']

const PROMO_VACIA = {
  nombre: '', descuento_porcentaje: '', fecha_inicio: '', fecha_fin: '', categoria: '', producto_id: '', activa: true
}

function Modal({ titulo, onCerrar, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-primary text-lg">{titulo}</h2>
          <button onClick={onCerrar} className="p-1.5 rounded-lg hover:bg-surface">
            <X className="w-5 h-5 text-text-muted" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function hoy() {
  return new Date().toISOString().split('T')[0]
}

function isVigente(p) {
  const hoyStr = hoy()
  return p.activa && p.fecha_fin >= hoyStr
}

function FormPromocion({ promo, onGuardar, onCerrar, guardando }) {
  const esEdicion = !!promo?.id
  const [form, setForm] = useState(esEdicion ? {
    nombre: promo.nombre,
    descuento_porcentaje: promo.descuento_porcentaje,
    fecha_inicio: promo.fecha_inicio,
    fecha_fin: promo.fecha_fin,
    categoria: promo.categoria || '',
    producto_id: promo.producto_id || '',
    activa: promo.activa
  } : PROMO_VACIA)

  const [productos, setProductos] = useState([])
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    obtenerTodosProductos().then(setProductos).catch(console.error)
  }, [])

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  ).slice(0, 5) // Mostrar pocos para no saturar

  const campo = (e) => setForm(f => ({
    ...f,
    [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
  }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = { ...form, descuento_porcentaje: Number(form.descuento_porcentaje) }
    
    // BLOQUE: Limpieza de lógica
    // Al seleccionar un producto específico, se anula la categoría.
    // Al seleccionar solo categoría, se anula el producto_id.
    if (form.producto_id) data.categoria = null
    if (form.categoria && !form.producto_id) data.producto_id = null
    
    onGuardar(data, promo?.id)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium text-text-secondary">Nombre de la promoción *</label>
        <input name="nombre" value={form.nombre} onChange={campo} required
          placeholder="Ej: Descuento de verano"
          className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Descuento (%) *</label>
          <input name="descuento_porcentaje" type="number" value={form.descuento_porcentaje} onChange={campo}
            required min={1} max={100} placeholder="Ej: 20"
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Categoría</label>
          <select name="categoria" value={form.categoria} onChange={campo}
            disabled={!!form.producto_id}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary disabled:opacity-50">
            <option value="">{form.producto_id ? 'N/A (Producto activo)' : 'Todas'}</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-span-2 space-y-1">
          <label className="text-sm font-medium text-text-secondary">O buscar un producto específico</label>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Escribe el nombre del jean..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary"
            />
            {busqueda && productosFiltrados.length > 0 && !form.producto_id && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-xl shadow-lg max-h-40 overflow-y-auto">
                {productosFiltrados.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setForm(f => ({ ...f, producto_id: p.id, categoria: '' }))
                      setBusqueda(p.nombre)
                    }}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-surface transition-colors"
                  >
                    {p.nombre}
                  </button>
                ))}
              </div>
            )}
            {form.producto_id && (
              <button 
                type="button"
                onClick={() => {
                  setForm(f => ({ ...f, producto_id: '' }))
                  setBusqueda('')
                }}
                className="absolute right-3 top-2.5 text-xs text-error hover:underline"
              >
                Quitar selección
              </button>
            )}
          </div>
          {form.producto_id && (
            <p className="text-[10px] text-accent font-medium px-2">
              Seleccionado: {productos.find(p => p.id === form.producto_id)?.nombre}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Fecha inicio *</label>
          <input name="fecha_inicio" type="date" value={form.fecha_inicio} onChange={campo} required
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Fecha fin *</label>
          <input name="fecha_fin" type="date" value={form.fecha_fin} onChange={campo} required
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" id="activa" name="activa" checked={form.activa} onChange={campo}
          className="w-4 h-4 text-primary rounded" />
        <label htmlFor="activa" className="text-sm font-medium text-text-secondary">
          Promoción activa
        </label>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCerrar}
          className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium text-text-secondary hover:bg-surface transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={guardando}
          className="flex-1 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-light transition-colors disabled:opacity-60">
          {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear promoción'}
        </button>
      </div>
    </form>
  )
}

function Promociones() {
  const [promociones, setPromociones] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modal, setModal] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const cargar = () => {
    setCargando(true)
    obtenerPromociones().then(setPromociones).catch(console.error).finally(() => setCargando(false))
  }

  useEffect(() => { cargar() }, [])

  const handleGuardar = async (data, id) => {
    setGuardando(true)
    try {
      if (id) await actualizarPromocion(id, data)
      else await crearPromocion(data)
      setModal(null)
      cargar()
    } catch (e) { alert(e.message) }
    finally { setGuardando(false) }
  }

  const handleToggle = async (p) => {
    try {
      await actualizarPromocion(p.id, { activa: !p.activa })
      setPromociones(prev => prev.map(x => x.id === p.id ? { ...x, activa: !x.activa } : x))
    } catch (e) { alert(e.message) }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar esta promoción?')) return
    await eliminarPromocion(id)
    setPromociones(prev => prev.filter(p => p.id !== id))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Promociones</h1>
          <p className="text-text-muted text-sm mt-1">{promociones.length} promociones creadas</p>
        </div>
        <button onClick={() => setModal('nueva')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-light transition-colors shadow-md">
          <Plus className="w-4 h-4" /> Nueva Promoción
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        {cargando ? (
          <div className="p-8 text-center text-text-muted animate-pulse">Cargando promociones...</div>
        ) : promociones.length === 0 ? (
          <div className="p-12 text-center">
            <Tag className="w-12 h-12 text-border mx-auto mb-3" />
            <p className="text-sm text-text-muted">No hay promociones creadas.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {/* Listado de todas las promociones con su estado (Vigente/Inactiva) */}
            {promociones.map(p => {
              const vigente = isVigente(p)
              return (
                <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-surface/40 transition-colors">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-display font-bold text-lg
                    ${vigente ? 'bg-accent/20 text-accent' : 'bg-gray-100 text-gray-400'}`}>
                    -{p.descuento_porcentaje}%
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-text-primary">{p.nombre}</p>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${vigente ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {vigente ? 'ACTIVA' : 'INACTIVA'}
                      </span>
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">
                      {p.fecha_inicio} → {p.fecha_fin}
                      {p.categoria && ` · ${p.categoria}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => handleToggle(p)}
                      className={`transition-colors ${p.activa ? 'text-primary' : 'text-text-muted'}`}
                      title={p.activa ? 'Desactivar' : 'Activar'}>
                      {p.activa
                        ? <ToggleRight className="w-6 h-6" />
                        : <ToggleLeft className="w-6 h-6" />}
                    </button>
                    <button onClick={() => setModal(p)}
                      className="p-2 rounded-lg hover:bg-primary/5 text-primary transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleEliminar(p.id)}
                      className="p-2 rounded-lg hover:bg-error/5 text-error transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modal && (
        <Modal
          titulo={modal === 'nueva' ? 'Nueva Promoción' : `Editar: ${modal.nombre}`}
          onCerrar={() => setModal(null)}
        >
          <FormPromocion
            promo={modal === 'nueva' ? null : modal}
            onGuardar={handleGuardar}
            onCerrar={() => setModal(null)}
            guardando={guardando}
          />
        </Modal>
      )}
    </div>
  )
}

export default Promociones
