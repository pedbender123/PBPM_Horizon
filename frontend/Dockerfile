# Estágio Base (Comum para Dev e Build)
FROM node:18-alpine as base
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Estágio de Desenvolvimento (O Docker Compose vai usar este)
FROM base as dev
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]

# Estágio de Build (Para produção)
FROM base as build
RUN npm run build

# Estágio de Produção (Nginx)
FROM nginx:alpine as prod
COPY --from=build /app/dist /usr/share/nginx/html
# Configuração para React Router no Nginx
RUN echo 'server { listen 80; location / { root /usr/share/nginx/html; index index.html index.htm; try_files $uri $uri/ /index.html; } }' > /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]