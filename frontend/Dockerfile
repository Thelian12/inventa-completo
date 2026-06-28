# ── Etapa 1: Build de React con Vite ──────────────────────
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Etapa 2: Servidor Apache ──────────────────────────────
FROM httpd:2.4-alpine
COPY --from=build /app/dist/ /usr/local/apache2/htdocs/

# Configurar Apache para React Router (SPA)
RUN echo '<Directory "/usr/local/apache2/htdocs">\n\
  Options Indexes FollowSymLinks\n\
  AllowOverride All\n\
  Require all granted\n\
</Directory>' >> /usr/local/apache2/conf/httpd.conf

COPY .htaccess /usr/local/apache2/htdocs/.htaccess

EXPOSE 80
