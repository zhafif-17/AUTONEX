FROM node:22-bookworm-slim AS deps

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

COPY backend/package.json backend/package-lock.json ./
COPY backend/prisma ./prisma

RUN npm ci \
  && npx prisma generate

FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY backend/ ./

RUN npm run build

FROM node:22-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/package-lock.json ./package-lock.json
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/prisma ./prisma

# Data seed membaca berkas contoh dari frontend/src/lib.
COPY --chown=node:node frontend/src/lib/data.ts /frontend/src/lib/data.ts
COPY --chown=node:node frontend/src/lib/banners.ts /frontend/src/lib/banners.ts
COPY --chown=node:node frontend/src/lib/articles.ts /frontend/src/lib/articles.ts
COPY --chown=node:node frontend/src/lib/demo-accounts.ts /frontend/src/lib/demo-accounts.ts

RUN mkdir -p /app/uploads \
  && chown node:node /app/uploads

USER node

EXPOSE 4000

CMD ["node", "dist/main"]
