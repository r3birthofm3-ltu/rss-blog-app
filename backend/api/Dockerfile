# Use Node LTS as the base image
FROM node:lts

WORKDIR /app

# Copy Prisma schema first so postinstall's `prisma generate` can find it
COPY prisma ./prisma

# Install dependencies (runs postinstall -> prisma generate automatically)
COPY package*.json ./
RUN npm ci

# Copy the rest of the app code
COPY . .

# Build the Next.js app for production
RUN npm run build

EXPOSE 3000

# Apply migrations, then start the production server
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]