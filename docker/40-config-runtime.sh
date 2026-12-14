#!/bin/sh
# Genera /config.js desde las variables API_URL y VERSION; sin API_URL el contenedor no arranca.
set -eu

if [ -z "${API_URL:-}" ]; then
    echo "ERROR: falta la variable de entorno API_URL" >&2
    exit 1
fi

# Se rechazan caracteres que permitirían inyectar código en config.js.
if ! printf '%s' "$API_URL" | grep -Eq '^https?://[A-Za-z0-9._:/-]+$'; then
    echo "ERROR: API_URL no tiene un formato válido (se espera http(s)://host[:puerto]/ruta)" >&2
    exit 1
fi
if ! printf '%s' "${VERSION:-}" | grep -Eq '^[A-Za-z0-9._-]*$'; then
    echo "ERROR: VERSION tiene caracteres no permitidos" >&2
    exit 1
fi

printf "window.__CONFIG__ = { API_URL: '%s', VERSION: '%s' };\n" "$API_URL" "${VERSION:-desconocida}" > /tmp/config.js
echo "config.js generado (API_URL=$API_URL, VERSION=${VERSION:-desconocida})"
