FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./
COPY backend/package.json backend/package.json
COPY frontend/package.json frontend/package.json
COPY packages/contracts/package.json packages/contracts/package.json
RUN npm ci

COPY backend backend
COPY packages/contracts packages/contracts
RUN npm run build --workspace=backend

EXPOSE 3001

CMD ["npm", "run", "start:prod", "--workspace=backend"]
