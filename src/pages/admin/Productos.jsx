import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Package, ChevronDown, ChevronUp, X } from 'lucide-react'
import {
  obtenerTodosProductos, crearProducto,
  actualizarProducto, eliminarProducto,
  upsertVariante, eliminarVariante
} from '../../services/adminService'

const GENEROS = ['hombre', 'mujer', 'unisex']
const CATEGORIAS = ['Baggy', 'Skinny', 'Slim', 'Regular', 'Wide Leg', 'Cargo', 'Otro']
const TALLAS = ['28', '30', '32', '34', '36', '38', '40', 'XS', 'S', 'M', 'L', 'XL', 'XXL']

const PROD_VACIO = { nombre: '', descripcion: '', precio: '', precio_anterior: '', categoria: '', genero: 'unisex', imagen: '', nuevo: false }

function Modal({ titulo, onCerrar, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-primary text-lg">{titulo}</h2>
          <button onClick={onCerrar} className="p-1.5 rounded-lg hover:bg-surface transition-colors">
            <X className="w-5 h-5 text-text-muted" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function VariantesEditor({ variantes, setVariantes }) {
  const agregar = () => setVariantes(v => [...v, { talla: '', color: '', stock: 0, _nuevo: true }])
  const actualizar = (idx, campo, valor) =>
    setVariantes(v => v.map((item, i) => i === idx ? { ...item, [campo]: valor } : item))
  const quitar = (idx) => setVariantes(v => v.filter((_, i) => i !== idx))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-text-primary">Variantes (Talla / Color / Stock)</label>
        <button type="button" onClick={agregar}
          className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
          <Plus className="w-3.5 h-3.5" /> Agregar variante
        </button>
      </div>
      {variantes.map((v, idx) => (
        <div key={idx} className="grid grid-cols-4 gap-2 items-center">
          <select value={v.talla} onChange={e => actualizar(idx, 'talla', e.target.value)}
            className="col-span-1 px-3 py-2 border border-border rounded-lg text-sm bg-surface focus:outline-none focus:border-primary">
            <option value="">Talla</option>
            {TALLAS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input value={v.color} onChange={e => actualizar(idx, 'color', e.target.value)}
            placeholder="Color" className="col-span-1 px-3 py-2 border border-border rounded-lg text-sm bg-surface focus:outline-none focus:border-primary" />
          <input type="number" value={v.stock} min={0} onChange={e => actualizar(idx, 'stock', Number(e.target.value))}
            placeholder="Stock" className="col-span-1 px-3 py-2 border border-border rounded-lg text-sm bg-surface focus:outline-none focus:border-primary" />
          <button type="button" onClick={() => quitar(idx)}
            className="flex items-center justify-center p-2 rounded-lg text-error hover:bg-error/5 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      {variantes.length === 0 && (
        <p className="text-xs text-text-muted text-center py-3 border-2 border-dashed border-border rounded-xl">
          Agrega al menos una variante para el producto
        </p>
      )}
    </div>
  )
}

function FormProducto({ producto, onGuardar, onCerrar, guardando }) {
  const esEdicion = !!producto?.id
  const [form, setForm] = useState(esEdicion ? {
    nombre: producto.nombre, descripcion: producto.descripcion || '',
    precio: producto.precio, precio_anterior: producto.precio_anterior || '',
    categoria: producto.categoria || '', genero: producto.genero || 'unisex',
    imagen: producto.imagen || '', nuevo: producto.nuevo || false
  } : PROD_VACIO)
  const [variantes, setVariantes] = useState(esEdicion ? (producto.variantes || []) : [])

  const campo = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = { ...form, precio: Number(form.precio), precio_anterior: form.precio_anterior ? Number(form.precio_anterior) : null }
    onGuardar(data, variantes, producto?.id)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-medium text-text-secondary">Nombre del producto *</label>
          <input name="nombre" value={form.nombre} onChange={campo} required
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Precio (COP) *</label>
          <input name="precio" type="number" value={form.precio} onChange={campo} required min={0}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Precio anterior (tachado)</label>
          <input name="precio_anterior" type="number" value={form.precio_anterior} onChange={campo} min={0}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Categoría</label>
          <select name="categoria" value={form.categoria} onChange={campo}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary">
            <option value="">Selecciona...</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-text-secondary">Género</label>
          <select name="genero" value={form.genero} onChange={campo}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary">
            {GENEROS.map(g => <option key={g} value={g} className="capitalize">{g}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-medium text-text-secondary">URL de imagen</label>
          <input name="imagen" value={form.imagen} onChange={campo} placeholder="https://..."
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary" />
        </div>
        <div className="sm:col-span-2 space-y-1">
          <label className="text-sm font-medium text-text-secondary">Descripción</label>
          <textarea name="descripcion" value={form.descripcion} onChange={campo} rows={3}
            className="w-full px-4 py-2 border border-border rounded-xl text-sm bg-surface focus:outline-none focus:border-primary resize-none" />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2">
          <input type="checkbox" name="nuevo" checked={form.nuevo} onChange={campo} id="chk-nuevo"
            className="w-4 h-4 text-primary rounded" />
          <label htmlFor="chk-nuevo" className="text-sm font-medium text-text-secondary">
            Marcar como "Nuevo"
          </label>
        </div>
      </div>

      <hr className="border-border" />
      <VariantesEditor variantes={variantes} setVariantes={setVariantes} />

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCerrar}
          className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium text-text-secondary hover:bg-surface transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={guardando}
          className="flex-1 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-light transition-colors disabled:opacity-60">
          {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </div>
    </form>
  )
}

function Productos() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState(null) // null | 'crear' | producto
  const [guardando, setGuardando] = useState(false)
  const [expandido, setExpandido] = useState(null)

  const cargar = () => {
    setCargando(true)
    obtenerTodosProductos().then(setProductos).catch(console.error).finally(() => setCargando(false))
  }

  useEffect(() => { cargar() }, [])

  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  )

  const handleGuardar = async (data, variantes, id) => {
    setGuardando(true)
    try {
      if (id) {
        await actualizarProducto(id, data)
        // Upsert variantes existentes
        for (const v of variantes) {
          await upsertVariante(v.id ? { ...v, producto_id: id } : { ...v, producto_id: id })
        }
      } else {
        await crearProducto(data, variantes)
      }
      setModal(null)
      cargar()
    } catch (e) { console.error(e); alert(e.message) }
    finally { setGuardando(false) }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer.')) return
    await eliminarProducto(id)
    cargar()
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Productos</h1>
          <p className="text-text-muted text-sm mt-1">{productos.length} productos en catálogo</p>
        </div>
        <button onClick={() => setModal('crear')}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-light transition-colors shadow-md">
          <Plus className="w-4 h-4" /> Agregar Producto
        </button>
      </div>

      {/* Buscador */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar producto..."
          className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl text-sm bg-white focus:outline-none focus:border-primary" />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        {cargando ? (
          <div className="p-8 text-center text-text-muted text-sm animate-pulse">Cargando productos...</div>
        ) : filtrados.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-border mx-auto mb-3" />
            <p className="text-text-muted text-sm">No hay productos registrados aún.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtrados.map(p => {
              const stockTotal = p.variantes?.reduce((acc, v) => acc + v.stock, 0) || 0
              const isExp = expandido === p.id
              return (
                <div key={p.id}>
                  <div className="flex items-center gap-4 px-5 py-4 hover:bg-surface/50 transition-colors">
                    <div className="w-12 h-14 rounded-lg overflow-hidden bg-surface border border-border shrink-0">
                      {p.imagen
                        ? <img src={p.imagen} alt={p.nombre} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-5 h-5 text-border" />
                          </div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-text-primary text-sm truncate">{p.nombre}</p>
                        {p.nuevo && <span className="text-[10px] font-bold px-1.5 py-0.5 bg-accent/20 text-accent rounded-full">NUEVO</span>}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                        <p className="text-xs text-text-muted capitalize">{p.genero} · {p.categoria}</p>
                        <span className={`text-xs font-medium ${stockTotal === 0 ? 'text-red-500' : stockTotal <= 5 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {stockTotal === 0 ? 'Sin stock' : `${stockTotal} und`}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-primary text-sm hidden sm:block">
                        ${Number(p.precio).toLocaleString('es-CO')}
                      </span>
                      <button onClick={() => setExpandido(isExp ? null : p.id)}
                        className="p-2 rounded-lg hover:bg-surface text-text-muted transition-colors">
                        {isExp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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
                  {isExp && (
                    <div className="px-5 pb-4 bg-surface/30 border-t border-border">
                      <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 pt-3">Variantes</p>
                      <div className="flex flex-wrap gap-2">
                        {p.variantes?.length > 0 ? p.variantes.map(v => (
                          <div key={v.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium
                            ${v.stock === 0 ? 'border-red-200 bg-red-50 text-red-600' : 'border-border bg-white text-text-secondary'}`}>
                            <span>{v.talla}</span>
                            {v.color && <span className="capitalize">· {v.color}</span>}
                            <span className="ml-1 font-bold">{v.stock} und</span>
                          </div>
                        )) : <p className="text-xs text-text-muted">Sin variantes</p>}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {modal && (
        <Modal
          titulo={modal === 'crear' ? 'Agregar Producto' : `Editar: ${modal.nombre}`}
          onCerrar={() => setModal(null)}
        >
          <FormProducto
            producto={modal === 'crear' ? null : modal}
            onGuardar={handleGuardar}
            onCerrar={() => setModal(null)}
            guardando={guardando}
          />
        </Modal>
      )}
    </div>
  )
}

export default Productos
