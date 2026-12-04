FROM node:22-alpine AS build

WORKDIR /app

COPY 06_backend/node-api/package.json 06_backend/node-api/package-lock.json ./
RUN npm ci

COPY 06_backend/node-api/tsconfig.json ./
COPY 06_backend/node-api/src ./src
RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
ENV ONTOLOGY_FILE_PATH=/app/data/ontology_md_inferred.ttl

COPY 06_backend/node-api/package.json 06_backend/node-api/package-lock.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY 06_backend/node-api/db/migrations ./db/migrations
COPY 04_ontology/ontology_md_inferred.ttl ./data/ontology_md_inferred.ttl
COPY 03_knowledge_tables/curated/media/entity_images.csv /03_knowledge_tables/curated/media/entity_images.csv

EXPOSE 3000

CMD ["node", "dist/server.js"]
