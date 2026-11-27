FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["./node_modules/.bin/tsx", "consultasBD.ts"]