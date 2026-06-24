import { describe, it, expect, vi } from 'vitest';

// Supongamos que esta es tu función de login en authService
// La simulamos aquí para propósitos de la prueba
const iniciarSesion = async (email, password) => {
  if (email === 'test@correo.com' && password === '123456') {
    return { exito: true, usuario: { id: 1, nombre: 'Juan' } };
  }
  throw new Error('Credenciales incorrectas');
};

describe('Pruebas de Autenticación (Login)', () => {
  it('TC-004: Debería iniciar sesión exitosamente con credenciales correctas', async () => {
    // 1. Preparación (Arrange)
    const emailCorrecto = 'test@correo.com';
    const passwordCorrecto = '123456';

    // 2. Ejecución (Act)
    const respuesta = await iniciarSesion(emailCorrecto, passwordCorrecto);

    // 3. Afirmaciones (Assert)
    expect(respuesta.exito).toBe(true);
    expect(respuesta.usuario).toBeDefined();
    expect(respuesta.usuario.nombre).toBe('Juan');
  });

  it('TC-005: Debería fallar al intentar iniciar sesión con credenciales incorrectas', async () => {
    // 1. Preparación (Arrange)
    const emailIncorrecto = 'falso@correo.com';
    const passwordIncorrecto = 'mala_clave';

    // 2 & 3. Ejecución y Afirmación combinadas para errores
    await expect(iniciarSesion(emailIncorrecto, passwordIncorrecto)).rejects.toThrow('Credenciales incorrectas');
  });
});
