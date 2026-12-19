FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
ENV CYPRESS_INSTALL_BINARY=0
FROM base AS dev
RUN npm ci
COPY prisma.config.ts ./
COPY backend ./backend
RUN npx prisma generate
USER node
CMD ["sh","-c","node_modules/.bin/prisma migrate deploy && exec node --watch --import tsx backend/src/index.ts"]
FROM dev AS build
USER root
COPY tsconfig.json ./
RUN node_modules/.bin/tsc && npm prune --omit=dev && npx prisma generate
FROM base AS production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/backend/data ./backend/data
COPY prisma.config.ts ./
COPY backend/prisma ./backend/prisma
USER node
EXPOSE 4000
CMD ["sh","-c","node_modules/.bin/prisma migrate deploy && exec node dist/index.js"]
