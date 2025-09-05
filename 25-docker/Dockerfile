# step 1: use official Node.js runtime as base image
FROM node:18-alpine

# step 2: set working directory in container
WORKDIR /app

# step 3: copy package files
COPY package*.json ./
COPY tsconfig.json ./

# step 4: install dependencies
RUN npm install

# step 5: copy source code
COPY src/ ./src/

# step 6: build the TypeScript code
RUN npm run build

# step 7: remove dev dependencies to reduce image size
RUN npm prune --production

# step 8: create non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S express -u 1001

# step 9: change ownership of the app directory
RUN chown -R express:nodejs /app
USER express

# step 10: expose port
EXPOSE 4000

# step 11: add health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# step 12: start the application
CMD ["npm", "start"]
