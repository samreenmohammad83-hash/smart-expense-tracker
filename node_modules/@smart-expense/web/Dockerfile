FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN npm ci --workspace=apps/web --include-workspace-root=false

COPY apps/web ./apps/web

WORKDIR /app/apps/web

ARG VITE_API=http://localhost:3001
ENV VITE_API=$VITE_API

RUN npm run build

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
