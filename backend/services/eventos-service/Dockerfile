FROM node:18-alpine AS base
WORKDIR /app

# Install dependencies at workspace root so shared package is available
COPY package*.json ./
COPY package-lock*.json ./
COPY shared/package*.json ./shared/
COPY services/eventos-service/package*.json ./services/eventos-service/

RUN npm install --no-audit --no-fund

COPY . .

WORKDIR /app/services/eventos-service
EXPOSE 3003
CMD ["node", "src/server.js"]
