FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY package*.json ./
COPY frontend/package*.json frontend/
COPY frontend/ frontend/
RUN npm install --omit=dev=false -w frontend
RUN npm run build -w frontend

FROM node:20-alpine AS backend
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
COPY backend/package*.json backend/
COPY backend/ backend/
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist
RUN npm install --omit=dev -w backend
RUN addgroup -S cravecart && adduser -S cravecart -G cravecart
USER cravecart
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -qO- http://127.0.0.1:5000/api/health >/dev/null || exit 1
CMD ["npm","run","start","-w","backend"]
