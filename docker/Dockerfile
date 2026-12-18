# ========== Stage 1: Build ==========
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency files first (leverage Docker cache)
COPY src/admin/package*.json ./

# Install all dependencies (including devDependencies, needed for build)
RUN npm ci

# Copy source code
COPY src/admin/ ./

ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY

# Build the Vite app, output to dist/
RUN npm run build

# ========== Stage 2: Runtime ==========
FROM node:20-alpine AS runtime

# Create non-root user (security best practice)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

WORKDIR /app

# Copy package.json (server needs to read version)
COPY --from=builder /app/package.json ./

# Keep the app version and module mode, but install Express as the only runtime dependency.
RUN npm pkg delete dependencies devDependencies && npm install --omit=dev express

# Copy built static files from builder stage
COPY --from=builder /app/dist ./dist

# Copy server code
COPY docker/server.js ./

# Change file ownership to non-root user
RUN chown -R appuser:appgroup /app

# Switch to non-root user
USER appuser

# Expose port (non-root users can only use ports > 1024)
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:8080/health', r => r.statusCode === 200 ? process.exit(0) : process.exit(1)).on('error', () => process.exit(1))"

CMD ["node", "server.js"]