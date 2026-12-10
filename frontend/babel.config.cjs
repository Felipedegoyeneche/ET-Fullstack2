// Babel solo se usa en las pruebas: Jest transforma JSX y módulos ES con estos presets.
// (Vite tiene su propio compilador para desarrollo y build.)
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
