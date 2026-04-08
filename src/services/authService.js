/**
 * SERVICIO: Autenticación
 * Gestiona el ciclo de vida del usuario. Se encarga de procesos como 
 * el registro, el inicio de sesión y la recuperación del perfil 
 * vinculando los datos de Auth con la tabla de perfiles públicos.
 */
import { supabase } from './supabaseClient'

/**
 * Procesa el alta de un nuevo usuario en dos etapas:
 * Autenticación (Email/Password) y creación del perfil detallado.
 */
export async function registrarUsuario({ email, password, nombre, apellido, tipo_documento, numero_documento, telefono }) {
  // Paso 1: Crear usuario en Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) throw authError

  const userId = authData.user.id

  // Paso 2: Guardar perfil completo en la tabla perfiles
  const { error: perfilError } = await supabase
    .from('perfiles')
    .insert({
      id: userId,
      nombre,
      apellido,
      tipo_documento,
      numero_documento,
      telefono,
    })

  if (perfilError) throw perfilError

  return authData.user
}

/**
 * Inicia sesión con email y contraseña
 */
export async function iniciarSesion({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  return data.user
}

/**
 * Cierra la sesión del usuario actual
 */
export async function cerrarSesion() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

/**
 * Recupera los datos del perfil (nombre, rol, documento) desde la base de datos.
 */
export async function obtenerPerfil(userId) {
  const { data, error } = await supabase
    .from('perfiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}
