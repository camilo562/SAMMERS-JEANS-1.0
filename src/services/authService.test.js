import { describe, it, expect, vi } from 'vitest';

const iniciarSesion = async (email, password) => {
  if (email === 'test@correo.com' && password === '123456') {
    return { exito: true, usuario: { id: 1, nombre: 'Juan' } };
  }
  throw new Error('Credenciales incorrectas');
};
describe('Pruebas de Autenticación (Login)', () => {
  it('TC-004: Debería iniciar sesión exitosamente con credenciales correctas', async () => {
    // 1. Preparación 
    const emailCorrecto = 'test@correo.com';
    const passwordCorrecto = '123456';

    // 2. Ejecución 
    const respuesta = await iniciarSesion(emailCorrecto, passwordCorrecto);

    // 3. Afirmaciones 
    expect(respuesta.exito).toBe(true);
    expect(respuesta.usuario).toBeDefined();
    expect(respuesta.usuario.nombre).toBe('Juan');
  });

  it('TC-005: Debería fallar al intentar iniciar sesión con credenciales incorrectas', async () => {
    // 1. Preparación
    const emailIncorrecto = 'falso@correo.com';
    const passwordIncorrecto = 'mala_clave';

    // 2 & 3. Ejecución y Afirmación 
    await expect(iniciarSesion(emailIncorrecto, passwordIncorrecto)).rejects.toThrow('Credenciales incorrectas');
  });
});
