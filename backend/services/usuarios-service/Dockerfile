FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies at workspace root so shared package is available
COPY package*.json ./
COPY package-lock*.json ./
COPY shared/package*.json ./shared/
COPY services/usuarios-service/package*.json ./services/usuarios-service/

RUN npm install --no-audit --no-fund

COPY . .

WORKDIR /app/services/usuarios-service
EXPOSE 3001
CMD ["node", "src/server.js"]
