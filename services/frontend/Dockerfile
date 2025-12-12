FROM node:18-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* tsconfig.json ./
COPY services/frontend ./services/frontend
RUN npm install
RUN npm run frontend:build && cp services/frontend/src/index.html services/frontend/dist/index.html

FROM nginx:alpine
COPY --from=build /app/services/frontend/dist /usr/share/nginx/html
EXPOSE 80

