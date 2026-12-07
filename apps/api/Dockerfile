FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN npm ci --workspace=apps/api --include-workspace-root=false

COPY apps/api/prisma ./apps/api/prisma
COPY apps/api/tsconfig.json ./apps/api/tsconfig.json
COPY apps/api/src ./apps/api/src
COPY apps/api/.env.example ./apps/api/.env

RUN npm run build --workspace=apps/api

EXPOSE 3001

CMD ["sh", "-c", "cd apps/api && npx prisma db push && npm run seed && npm start"]
