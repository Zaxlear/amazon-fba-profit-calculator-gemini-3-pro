# ===== Frontend Builder Stage =====
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies first (for caching)
COPY frontend/package*.json ./
RUN npm ci

# Copy source and build
COPY frontend/ ./
RUN npm run build

# ===== Backend Runtime Stage =====
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies (sqlite3)
RUN apt-get update && apt-get install -y --no-install-recommends \
    sqlite3 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY backend/ ./backend/

# Copy frontend build from builder stage
# We'll put it in /app/static, which FastAPI will mount
COPY --from=frontend-builder /app/frontend/dist ./static

# Create data directory for SQLite
RUN mkdir -p /app/data
VOLUME ["/app/data"]

# Environment variables
ENV PYTHONUNBUFFERED=1
ENV DATABASE_URL="sqlite:///./data/fba_projects.db"

# Expose port
EXPOSE 8000

# Command to run the application
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
