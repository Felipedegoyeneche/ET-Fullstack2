import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../api/authService';
import { CLAVE_SESION, EVENTO_SESION_EXPIRADA } from '../api/axiosConfig';

const AuthContext = createContext(null);

// Lee la sesión guardada para que un F5 no cierre la sesión.
const leerSesionGuardada = () => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION)) ?? null;
  } catch {
    return null;
  }
};

// Estado global de autenticación: quién está conectado, con qué rol y su token.
export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesionGuardada);

  const login = useCallback(async (username, password) => {
    const datos = await authService.login(username, password);
    localStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
    setSesion(datos);
    return datos;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(CLAVE_SESION);
    setSesion(null);
  }, []);

  // Si el backend responde 401 (token vencido o inválido), axiosConfig avisa y se cierra la sesión.
  useEffect(() => {
    window.addEventListener(EVENTO_SESION_EXPIRADA, logout);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, logout);
  }, [logout]);

  const valor = useMemo(
    () => ({
      usuario: sesion ? { username: sesion.username, rol: sesion.rol } : null,
      estaAutenticado: Boolean(sesion?.token),
      esAdmin: sesion?.rol === 'ADMIN',
      login,
      logout,
    }),
    [sesion, login, logout]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
