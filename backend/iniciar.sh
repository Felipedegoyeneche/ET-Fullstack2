#!/usr/bin/env bash
# Inicia el backend y el frontend de Nómada Austral desde la carpeta del backend.
# Uso: ./iniciar.sh [dev|build|preview|compilar]   (por defecto: dev)
#   - Si el backend (8081) o el frontend (5173) ya están corriendo, no los vuelve a iniciar.
#   - Con Ctrl+C se detiene solo lo que este comando inició.
# No modifica el código del backend: usa el mismo script que `npm run dev` en ../frontend.
set -e
cd "$(dirname "$0")"
FRONT="../frontend"

if [ ! -f "$FRONT/scripts/dev.mjs" ]; then
  echo "No se encontró $FRONT. Este script necesita la carpeta del frontend junto al backend."; exit 1
fi
if [ ! -d "$FRONT/node_modules" ]; then
  echo "Faltan las dependencias del frontend. Ejecuta primero:  cd $FRONT && npm install"; exit 1
fi

exec node "$FRONT/scripts/dev.mjs" "${1:-dev}"
