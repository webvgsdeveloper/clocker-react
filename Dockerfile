# syntax=docker/dockerfile:1.4
# Build
FROM node:22-slim AS builder
WORKDIR /app

# ENV
ENV NODE_OPTIONS="--max-old-space-size=2048"

COPY package*.json ./
# Reintenta ante cortes de red (ECONNRESET); la caché conserva lo ya descargado.
RUN --mount=type=cache,target=/root/.npm \
    for i in 1 2 3 4 5; do \
      npm ci --no-audit --prefer-offline --maxsockets=5 --fetch-retries=5 && exit 0; \
      echo "npm ci: intento $i fallido"; sleep 10; \
    done; exit 1

# Build Arguments
ARG VITE_API_URL=https://api.ventureglobalsolution.com/api
ARG VITE_SOCKET_URL=https://api.ventureglobalsolution.com
ARG VITE_BASE_PATH=/
ARG VITE_TURN_URL=
ARG VITE_TURN_USERNAME=
ARG VITE_TURN_PASSWORD=

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL
ENV VITE_BASE_PATH=$VITE_BASE_PATH
ENV VITE_TURN_URL=$VITE_TURN_URL
ENV VITE_TURN_USERNAME=$VITE_TURN_USERNAME
ENV VITE_TURN_PASSWORD=$VITE_TURN_PASSWORD

COPY . .
# Verificación de tipos estricta antes de empaquetar: `vite build` no comprueba
# tipos, así que el typecheck bloquea el build de la imagen ante errores de TS.
RUN npm run typecheck
RUN npm run build

# NGINX Alpine No-Root
FROM nginx:1.27-alpine-slim AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

RUN touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d

USER nginx

EXPOSE 80

HEALTHCHECK --interval=20s --timeout=4s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:80/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
