FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN chown node:node /app
USER node
CMD ["npm","run","dev","--","--hostname","0.0.0.0"]
