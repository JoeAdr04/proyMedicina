FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies at workspace root so shared package is available
COPY package*.json ./
COPY package-lock*.json ./
COPY shared/package*.json ./shared/
COPY services/ambientes-service/package*.json ./services/ambientes-service/

RUN npm install --no-audit --no-fund

COPY . .

WORKDIR /app/services/ambientes-service
EXPOSE 3002
CMD ["node", "src/server.js"]
