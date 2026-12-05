import { describe, expect, it } from 'vitest';
import { esValido, validarLogin } from '../utils/validaciones';

describe('validarLogin (validación JS del formulario de login)', () => {
  it('exige usuario y contraseña cuando vienen vacíos', () => {
    const errores = validarLogin({ username: '   ', password: '' });
    expect(errores.username).toBe('Ingresa tu nombre de usuario.');
    expect(errores.password).toBe('Ingresa tu contraseña.');
    expect(esValido(errores)).toBe(false);
  });

  it('rechaza usuarios con caracteres no permitidos y contraseñas cortas', () => {
    const errores = validarLogin({ username: 'ad min!', password: '123' });
    expect(errores.username).toMatch(/Entre 3 y 30 caracteres/);
    expect(errores.password).toMatch(/al menos 6 caracteres/);
  });

  it('acepta credenciales con formato correcto', () => {
    expect(esValido(validarLogin({ username: 'admin', password: 'secreto1' }))).toBe(true);
  });
});
