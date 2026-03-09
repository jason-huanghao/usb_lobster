# Lobster Launcher - Dockerfile
# Multi-stage build for production deployment

# Stage 1: Backend build
FROM node:18-alpine AS backend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Build backend
RUN npm run server:build

# Stage 2: Frontend build
FROM node:18-alpine AS frontend-builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src/ ./src/
COPY vite.config.js ./
COPY tailwind.config.js ./
COPY postcss.config.js ./
COPY index.html ./

# Build frontend
RUN npm run build

# Stage 3: Production image
FROM node:18-alpine AS production

# Install system dependencies for production
RUN apk add --no-cache dumb-init

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy built applications
COPY --from=backend-builder /app/dist ./dist
COPY --from=frontend-builder /app/dist ./public

# Copy configuration files
COPY package*.json ./
COPY prisma ./prisma/

# Install production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy start script
COPY docker/start.sh ./
COPY docker/entrypoint.sh ./

# Create necessary directories
RUN mkdir -p logs data && \
    chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Start the application
ENTRYPOINT ["/docker/entrypoint.sh"]
CMD ["/docker/start.sh"]