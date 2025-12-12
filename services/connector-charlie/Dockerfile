FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* .npmrc* ./
RUN npm install --production=false
COPY . .
EXPOSE 3008
CMD ["npx","ts-node","services/connector-charlie/src/index.ts"]



