# Use node LTS alpine image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency configs
COPY package*.json ./

# Install packages
RUN npm ci --only=production

# Copy app source files
COPY src/ ./src/

# Expose HTTP port
EXPOSE 5000

# Set environment
ENV NODE_ENV=production

# Boot server
CMD ["node", "src/server.js"]
