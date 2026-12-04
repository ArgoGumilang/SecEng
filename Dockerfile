# Stage 1: install dependencies (npm hanya dipakai di sini)
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Stage 2: image akhir yang dijalankan (tanpa npm/yarn/corepack)
FROM node:24-slim
ENV NODE_ENV=production
WORKDIR /app

# Tambal paket sistem (Debian) yang sudah punya versi perbaikan
RUN apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

# npm membawa paket sendiri (misalnya node-tar) yang dipindai Trivy.
# Aplikasi tidak butuh npm saat runtime, jadi dibuang dari image akhir.
RUN rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /opt/yarn* /usr/local/bin/yarn /usr/local/bin/yarnpkg

COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json app.js ./

USER node
EXPOSE 3000
CMD ["node", "app.js"]
