import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Renderiza una página dentro de un router en memoria, con su ruta de listado
// y su ruta de edición (/:id/editar), igual que en App.jsx.
export function renderConRouter(Pagina, { base, ruta = base }) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={base} element={<Pagina />} />
        <Route path={`${base}/:id/editar`} element={<Pagina />} />
      </Routes>
    </MemoryRouter>
  );
}
