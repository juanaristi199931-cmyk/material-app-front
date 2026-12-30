# Imagen base de Node
#FROM node:14.21.3
FROM node:16.16.0

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar package.json y lock file primero para aprovechar la cache
#COPY package*.json ./
COPY package.json ./

# Forzar a usar el registry correcto (evita bloqueos de DNS en Docker Desktop)
RUN npm config set registry https://registry.npmjs.org/

# Instalar dependencias
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto de Vite
EXPOSE 8080

# Comando por defecto (modo desarrollo)
# CMD ["npm", "run", "serve", "--", "--host", "0.0.0.0"]
# CMD ["npm", "run", "serve"]