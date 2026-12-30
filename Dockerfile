# Stage 1: build the static site on the build machine's own architecture
FROM --platform=$BUILDPLATFORM node:24-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm@10.24.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm exec next build

# Stage 2: serve the files with nginx as a non-root user (no Node.js at runtime)
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx/static.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/out /usr/share/nginx/html
EXPOSE 8080
