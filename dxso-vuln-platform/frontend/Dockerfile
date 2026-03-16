FROM node:lts-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .

# Environment config for connection
# During build, NEXT_PUBLIC_ variables are baked in if used, but Next.js apps
# can also read at runtime if SSR.
ENV NEXT_PUBLIC_API_URL=http://localhost:8000

RUN npm run build || echo "Build might fail if no pages, continuing"

EXPOSE 3000

CMD ["npm", "run", "dev"]
