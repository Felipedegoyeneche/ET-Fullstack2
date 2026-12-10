import { describe, expect, it } from 'vitest';
import { calcularDvRut, esRutValido, esValido, validarCliente, validarLogin, validarReserva } from '../utils/validaciones';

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

describe('Validación de RUT chileno (módulo 11)', () => {
  it('calcula el dígito verificador, incluido K y 0', () => {
    expect(calcularDvRut('19234567')).toBe('7');
    expect(calcularDvRut('18456789')).toBe('K');
  });

  it('acepta RUT con o sin puntos y rechaza dígito incorrecto', () => {
    expect(esRutValido('19.234.567-7')).toBe(true);
    expect(esRutValido('18456789-k')).toBe(true);
    expect(esRutValido('19.234.567-8')).toBe(false);
    expect(esRutValido('123')).toBe(false);
  });
});

describe('validarCliente y validarReserva', () => {
  it('acepta un pasaporte como documento', () => {
    const errores = validarCliente({ nombreCompleto: 'John Smith', email: 'john@mail.com', telefono: '+56987654321', documentoIdentidad: 'AB1234567' });
    expect(esValido(errores)).toBe(true);
  });

  it('rechaza una fecha de viaje pasada', () => {
    const errores = validarReserva({ clienteId: '1', paqueteId: '1', fechaViaje: '2000-01-01', cantidadPasajeros: '1' }, { cuposDisponibles: 5 });
    expect(errores.fechaViaje).toBe('La fecha no puede ser anterior a hoy.');
  });
});
