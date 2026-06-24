/**
 * BLOQUE: Gestión de Usuarios (AuthContext)
 * Centraliza el estado de la sesión. Determina si existe un usuario conectado,
 * su identidad y el rol (cliente o administrador). 
 * Es fundamental para habilitar o restringir el acceso al panel administrativo.
 */
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'
import { obtenerPerfil } from '../services/authService'

// 1. Crear el contexto
const AuthContext = createContext()

// 2. Hook personalizado para usar el contexto más fácil
export function useAuth() {
  return useContext(AuthContext)
}

// 3. El proveedor del contexto que envolverá la app
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargandoAuth, setCargandoAuth] = useState(true)

  useEffect(() => {
    // Función para obtener el perfil cuando sabemos quién es el usuario
    const cargarPerfil = async (userId) => {
      try {
        const data = await obtenerPerfil(userId)
        setPerfil(data)
      } catch (error) {
        console.error('Error al cargar perfil:', error)
      }
    }

    // Al iniciar, el sistema consulta a Supabase por una sesión activa.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUsuario(session.user)
        // Se dispara la carga automática del perfil (nombre, rol) si hay sesión activa.
        cargarPerfil(session.user.id).finally(() => setCargandoAuth(false))
      } else {
        setUsuario(null)
        setPerfil(null)
        setCargandoAuth(false)
      }
    })

    // Nos quedamos escuchando por si el usuario entra o sale (login/logout) 
    // para reaccionar al instante y actualizar la interfaz.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setUsuario(session.user)
          cargarPerfil(session.user.id)
        } else {
          setUsuario(null)
          setPerfil(null)
        }
        setCargandoAuth(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const valor = {
    usuario,
    perfil,
    cargandoAuth,
    setPerfil
  }

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  )
}
