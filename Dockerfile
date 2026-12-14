# syntax=docker/dockerfile:1

# Etapa de compilación: Node solo vive aquí.
FROM node:22-alpine AS construccion
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa final: nginx sin privilegios con la carpeta compilada; sin Node ni código fuente.
FROM nginxinc/nginx-unprivileged:1.27-alpine AS ejecucion
ARG VERSION=desconocida
ENV VERSION=${VERSION}
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 docker/40-config-runtime.sh /docker-entrypoint.d/40-config-runtime.sh
COPY --from=construccion /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
