// Configuración de Jest para las pruebas unitarias del frontend React.
export default {
  // Simula el DOM del navegador (document, window, localStorage)
  testEnvironment: 'jsdom',
  // Matchers extra (toBeInTheDocument, toHaveClass...) y ajustes globales
  setupFilesAfterEnv: ['<rootDir>/src/tests/setup.js'],
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  moduleNameMapper: {
    // Los imports de CSS no importan en las pruebas
    '\\.(css|scss)$': 'identity-obj-proxy',
    // Axios publica ESM para navegador; en Jest se usa su build CommonJS
    '^axios$': 'axios/dist/node/axios.cjs',
  },
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/tests/**'],
};
