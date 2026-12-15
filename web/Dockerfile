FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node . .
RUN DATABASE_URL=postgresql://localhost/build npm run db:generate && chown node:node /app && chown -R node:node src/generated
USER node
CMD ["npm","run","dev","--","--hostname","0.0.0.0"]
