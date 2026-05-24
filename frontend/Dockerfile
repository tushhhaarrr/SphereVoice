# Stage 1: Build the React/Vite app
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Install dependencies first to leverage Docker cache
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the application code
COPY . .

# Build the frontend application
RUN npm run build

# Stage 2: Serve the app with Nginx
FROM nginx:alpine

# Remove default Nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 80 (internal to Docker network)
EXPOSE 80

# Note: The nginx.conf will be mounted via docker-compose or overridden if we were serving directly,
# but we rely on a separate Nginx container acting as a reverse proxy in this setup. 
# This internal nginx just serves static files for the frontend service.

CMD ["nginx", "-g", "daemon off;"]
