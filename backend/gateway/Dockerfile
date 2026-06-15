FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies at workspace root so shared package is available
COPY package*.json ./
COPY package-lock*.json ./
COPY shared/package*.json ./shared/
COPY gateway/package*.json ./gateway/

RUN npm install --no-audit --no-fund

COPY . .

WORKDIR /app/gateway
EXPOSE 3000
CMD ["node", "src/server.js"]
