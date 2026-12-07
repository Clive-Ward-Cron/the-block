# Build stage: install exactly what the lockfile says, then type-check and build.
FROM node:24-alpine AS build
WORKDIR /app
# Dependencies are copied first so this layer is reused when only source changes.
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage: only the built files and a web server that does not run as root.
FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
