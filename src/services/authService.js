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
      email,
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

export async function actualizarPerfil(userId, nuevosDatos) {
  const { data, error } = await supabase
    .from('perfiles')
    .update(nuevosDatos)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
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

/**
 * PASO 1 — Recuperación de contraseña:
 * Envía un correo con el enlace mágico de recuperación al email dado.
 * Supabase maneja el envío del correo y la generación del token seguro.
 * El usuario recibirá un link que lo llevará a /actualizar-password.
 * 
 * @param {string} email - Correo del usuario que olvidó su contraseña
 * @param {string} redirectTo - URL a la que Supabase redirigirá tras validar el token
 */
export async function solicitarRecuperacionPassword(email, redirectTo) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  })
  if (error) throw error
}

/**
 * PASO 2 — Actualizar contraseña:
 * Una vez que el usuario llega desde el link del correo (con sesión activa),
 * este método actualiza su contraseña en Supabase Auth.
 * Solo funciona cuando hay una sesión activa (token del link de recuperación).
 * 
 * @param {string} nuevaPassword - La nueva contraseña elegida por el usuario
 */
export async function actualizarPassword(nuevaPassword) {
  const { error } = await supabase.auth.updateUser({
    password: nuevaPassword,
  })
  if (error) throw error
}
