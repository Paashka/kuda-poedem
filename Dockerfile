# syntax=docker/dockerfile:1

# Этап 1: сборка клиентской части (React + Vite)
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

# Этап 2:production-образ: Express API + собранный SPA + PostgreSQL-клиент
FROM node:20-alpine AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY server ./server
COPY src/data.js ./src/data.js
COPY --from=build /app/dist ./dist

EXPOSE 3001

USER node

CMD ["node", "server/index.js"]
