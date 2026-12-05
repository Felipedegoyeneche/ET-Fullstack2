// Levanta / compila automáticamente el backend Spring Boot que está en ../backend.
//   npm run dev     -> inicia el backend (lo compila si falta) y luego Vite en modo desarrollo
//   npm run build   -> compila el backend (.jar) y el frontend (dist/) y luego inicia la app (como preview)
//   npm run compilar -> solo compila (backend + frontend), sin iniciar nada
//   npm run preview -> inicia el backend y sirve el build de producción (dist/) en el puerto 5173
// Si la carpeta ../backend no existe (ej. solo se entregó el ZIP del frontend), solo se ejecuta Vite.
// Misma idea para ambos lados: si el backend o el frontend ya están corriendo, no se vuelven a iniciar.
// También se puede lanzar desde la carpeta del backend con ./iniciar.sh [dev|build|preview|compilar].
import { execSync, spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const modo = process.argv[2] ?? 'dev';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.resolve(raiz, '..', 'backend');
const hayBackend = existsSync(path.join(backend, 'pom.xml'));
const puerto = Number(
  readFileSync(path.join(raiz, 'src/api/axiosConfig.js'), 'utf8').match(/PUERTO_BACKEND\s*=\s*(\d+)/)[1]
);
const PUERTO_FRONT = 5173;
const log = (m) => console.log(`\x1b[36m[backend]\x1b[0m ${m}`);
const logFront = (m) => console.log(`\x1b[35m[frontend]\x1b[0m ${m}`);

// Vite escucha en ::1 (IPv6) y Spring en IPv4/IPv6: se prueban ambas direcciones
const conecta = (p, host) =>
  new Promise((resolve) => {
    const s = net.connect(p, host);
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('error', () => resolve(false));
  });
const abierto = async (p) => (await conecta(p, '127.0.0.1')) || (await conecta(p, '::1'));
const puertoAbierto = () => abierto(puerto);

// Java 17-25: con JDK 26+ Lombok no compila. En macOS se busca el JDK 25/21/17 instalado.
const javaHome = () => {
  if (process.platform === 'darwin') {
    for (const v of ['25', '21', '17']) {
      try {
        return execSync(`/usr/libexec/java_home -v ${v}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
      } catch { /* probar la siguiente versión */ }
    }
  }
  return process.env.JAVA_HOME;
};
const home = javaHome();
const env = home ? { ...process.env, JAVA_HOME: home } : process.env;

const buscarJar = () => {
  const dir = path.join(backend, 'target');
  const jar = existsSync(dir) && readdirSync(dir).find((f) => f.endsWith('.jar') && !f.includes('original'));
  return jar ? path.join(dir, jar) : null;
};

// El repo no trae .mvn/, así que se usa Maven instalado. proc=full activa Lombok en JDK 23+.
const compilarBackend = () => {
  log('compilando con Maven...');
  execSync('mvn -q -DskipTests -Dmaven.compiler.proc=full package', { cwd: backend, env, stdio: 'inherit' });
  log(`listo: ${path.relative(raiz, buscarJar())}`);
};

let procesoBackend = null;

const iniciarBackend = async () => {
  if (await puertoAbierto()) return log(`ya está corriendo en el puerto ${puerto}`);
  if (!hayBackend) return log(`no se encontró ${backend}; inicia el backend a mano`);
  if (!buscarJar()) compilarBackend();

  log(`iniciando ${path.basename(buscarJar())} en el puerto ${puerto}...`);
  procesoBackend = spawn(home ? path.join(home, 'bin', 'java') : 'java', ['-jar', buscarJar()], {
    cwd: backend,
    env,
    stdio: 'ignore',
  });
  procesoBackend.on('exit', (code) => code && log(`se detuvo (código ${code})`));

  for (let i = 0; i < 60; i++) {
    if (await puertoAbierto()) return log(`listo: http://localhost:${puerto}/swagger-ui/index.html`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  log('no respondió en 60 s; la app mostrará el error de conexión');
};

const vite = (args) => spawn(process.execPath, [path.join(raiz, 'node_modules/vite/bin/vite.js'), ...args], { cwd: raiz, stdio: 'inherit' });

const compilar = async () => {
  if (!hayBackend) log(`no se encontró ${backend}; se compila solo el frontend`);
  // Si el backend ya está corriendo y compilado, no se recompila (se omite)
  else if ((await puertoAbierto()) && buscarJar()) log(`ya está corriendo en el puerto ${puerto}; se omite compilarlo`);
  else compilarBackend();
  return new Promise((resolve) => vite(['build']).on('exit', (code) => (code ? process.exit(code) : resolve())));
};

if (modo === 'compilar') {
  await compilar();
} else {
  if (modo === 'build') await compilar();
  await iniciarBackend();

  // Si el frontend ya está corriendo en 5173, se omite (no se abre un segundo Vite)
  let proceso = null;
  if (await abierto(PUERTO_FRONT)) {
    logFront(`ya está corriendo en http://localhost:${PUERTO_FRONT}; se omite iniciarlo`);
    if (!procesoBackend) process.exit(0); // nada que mantener vivo
    logFront('el backend iniciado aquí queda activo hasta Ctrl+C');
  } else {
    proceso = vite(modo === 'dev' ? [] : ['preview', '--port', String(PUERTO_FRONT), '--strictPort']);
    proceso.on('exit', () => { procesoBackend?.kill(); process.exit(); });
  }

  // Al cerrar (Ctrl+C) se detiene solo lo que se inició aquí
  const cerrar = () => {
    procesoBackend?.kill();
    proceso?.kill();
    process.exit();
  };
  process.on('SIGINT', cerrar);
  process.on('SIGTERM', cerrar);
}
