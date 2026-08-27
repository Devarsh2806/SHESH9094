# ==============================
# STAGE 1: Build the React SPA
# ==============================
FROM node:20-alpine AS build

WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# ==============================
# STAGE 2: Python Backend Server
# ==============================
FROM python:3.11-slim

WORKDIR /app

# Install OS dependencies necessary for Python libraries (if any)
RUN apt-get update && apt-get install -y gcc build-essential && rm -rf /var/lib/apt/lists/*

# Copy backend requirements and install
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy all backend code into the container
COPY backend/ ./backend/

# Move the compiled React frontend from Stage-1 into the FastAPI static directory so FastAPI can serve it
COPY --from=build /app/frontend/dist ./backend/app/static

EXPOSE 8000
ENV PORT=8000

# Set Python Path so the backend module resolves properly
ENV PYTHONPATH=/app/backend

# The command executes inside /app/backend to run the server
WORKDIR /app/backend

# Use uvicorn on the container port 0.0.0.0
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]
