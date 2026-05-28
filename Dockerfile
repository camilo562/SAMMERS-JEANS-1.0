# Usa una imagen oficial de Node.js como entorno de construcción
FROM node:20-alpine

# Establece el directorio de trabajo en el contenedor
WORKDIR /app

# Copia los archivos de configuración del proyecto
COPY package.json package-lock.json ./

# Instala las dependencias del proyecto
RUN npm install

# Copia el resto de los archivos del proyecto al contenedor
COPY . .

# Expone el puerto 5173 para que Vite pueda ser accedido
EXPOSE 5173

# Ejecuta Vite exponiendo en la red del contenedor para que sea accesible desde nuestra máquina
CMD ["npm", "run", "dev", "--", "--host"]
