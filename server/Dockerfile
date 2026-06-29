FROM node:20-alpine

WORKDIR /app

# Install dependencies first (for caching)
COPY package*.json ./
RUN npm install

# Copy Prisma schema and generate client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy source and compile TypeScript
COPY . .
RUN npm run build

EXPOSE 4000
ENV PORT=4000
ENV NODE_ENV=production

# Run migrations and start Express server
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/index.js"]
