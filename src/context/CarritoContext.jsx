/**
 * BLOQUE: Gestión del Carrito (CarritoContext)
 * Funciona como la bolsa de compras virtual del cliente. 
 * El uso de localStorage permite que los artículos permanezcan guardados 
 * incluso si se cierra el navegador.
 */
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'

const CarritoContext = createContext()

export function useCarrito() {
  return useContext(CarritoContext)
}

export function CarritoProvider({ children }) {
  // Se inicializa desde localStorage para persistir entre recargas
  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem('carrito')
      return guardado ? JSON.parse(guardado) : []
    } catch {
      return []
    }
  })

  // El carrito se guarda en el almacenamiento del navegador (localStorage)
  // para evitar la pérdida de datos al recargar la página.
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(items))
  }, [items])

  // Escuchar cuando el usuario cierra sesión para vaciar el carrito
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setItems([])
        localStorage.removeItem('carrito')
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  /**
   * Esta función se encarga de añadir productos. 
   * Si existe un artículo con la misma id y talla, incrementa la cantidad 
   * en lugar de crear un registro duplicado.
   */
  function agregarAlCarrito({ id, nombre, imagen, precio, categoria }, talla, color, cantidad) {
    setItems(prev => {
      const existente = prev.find(i => i.id === id && i.talla === talla)
      if (existente) {
        return prev.map(i =>
          i.id === id && i.talla === talla
            ? { ...i, cantidad: i.cantidad + cantidad }
            : i
        )
      }
      return [...prev, { id, nombre, imagen, precio, categoria, talla, color, cantidad }]
    })
  }

  // Elimina un item especifico por id y talla
  function eliminarDelCarrito(id, talla) {
    setItems(prev => prev.filter(i => !(i.id === id && i.talla === talla)))
  }

  // Actualiza la cantidad de un item especifico
  function actualizarCantidad(id, talla, nuevaCantidad) {
    if (nuevaCantidad < 1) return
    setItems(prev =>
      prev.map(i =>
        i.id === id && i.talla === talla ? { ...i, cantidad: nuevaCantidad } : i
      )
    )
  }

  // Vacia el carrito por completo
  function limpiarCarrito() {
    setItems([])
    localStorage.removeItem('carrito')
  }

  // Cantidad total de articulos en el carrito
  const totalItems = items.reduce((acc, i) => acc + i.cantidad, 0)

  // Precio total del carrito
  const totalPrecio = items.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0)

  const valor = {
    items,
    agregarAlCarrito,
    eliminarDelCarrito,
    actualizarCantidad,
    limpiarCarrito,
    totalItems,
    totalPrecio,
  }

  return (
    <CarritoContext.Provider value={valor}>
      {children}
    </CarritoContext.Provider>
  )
}
