import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'node:util';

// React Router 7 usa TextEncoder, que el jsdom de Jest no incluye: se toma el de Node.
Object.assign(globalThis, { TextEncoder, TextDecoder });

// Node 22+ expone un localStorage global propio que, sin --localstorage-file,
// queda inutilizable y tapa al de jsdom. Se reemplaza por uno en memoria.
if (typeof globalThis.localStorage?.clear !== 'function') {
  let datos = {};
  const almacenamiento = {
    getItem: (k) => (k in datos ? datos[k] : null),
    setItem: (k, v) => {
      datos[k] = String(v);
    },
    removeItem: (k) => {
      delete datos[k];
    },
    clear: () => {
      datos = {};
    },
    key: (i) => Object.keys(datos)[i] ?? null,
    get length() {
      return Object.keys(datos).length;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: almacenamiento, configurable: true });
}

// jsdom no implementa window.confirm: en las pruebas se confirma siempre.
window.confirm = () => true;
