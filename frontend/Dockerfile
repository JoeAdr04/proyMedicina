### Stage: build
FROM node:18-alpine AS build
WORKDIR /app

COPY package*.json ./
COPY package-lock*.json ./
COPY . .

RUN npm install --no-audit --no-fund
RUN npm run build

### Stage: production
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

