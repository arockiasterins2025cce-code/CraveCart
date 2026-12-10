FROM node:20-alpine AS client-build
WORKDIR /app
COPY package*.json ./
COPY client/package*.json client/
COPY client/ client/
RUN npm install --omit=dev=false -w client
RUN npm run build -w client

FROM node:20-alpine AS server
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
COPY server/package*.json server/
COPY server/ server/
COPY --from=client-build /app/client/dist /app/client/dist
RUN npm install --omit=dev -w server
RUN addgroup -S cravecart && adduser -S cravecart -G cravecart
USER cravecart
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -qO- http://127.0.0.1:5000/api/health >/dev/null || exit 1
CMD ["npm","run","start","-w","server"]
