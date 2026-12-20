
# Build stage
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Use relative API URLs; Nginx will proxy /api requests
ARG VITE_API_URL=/

ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# Production web server
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

# Custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
