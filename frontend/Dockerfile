FROM node:lts

WORKDIR /app

# Accept the API URL at build time, bake it into the Next.js bundle
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

COPY package*.json ./
RUN npm ci

COPY . .

# Build the production bundle (this is where NEXT_PUBLIC_API_URL gets baked in)
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]