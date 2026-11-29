# Node 26 runs the TypeScript sources directly (type stripping), no build step
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml ./
# --ignore-scripts skips the "prepare" lefthook install (dev-only, needs .git)
RUN pnpm install --prod --frozen-lockfile --ignore-scripts
COPY src ./src
USER node
# Required env: BOT_TOKEN, GEMINI_TOKEN, FIREBASE_SERVICE_ACCOUNT (base64 JSON)
CMD ["node", "src/index.ts"]
