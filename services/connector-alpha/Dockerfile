FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* .npmrc* ./
RUN npm install --production=false
COPY . .
EXPOSE 3006
CMD ["npx","ts-node","services/connector-alpha/src/index.ts"]



