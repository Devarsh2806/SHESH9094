# SHESH9094 Production Deployment Strategy

This document outlines the professional deployment architecture for taking the SHESH9094 Diamond Intelligence Platform from local development to a globally available, highly resilient production environment.

## Architecture Overview

We will utilize a modern PaaS (Platform as a Service) stack to minimize devops overhead while maximizing scalability.

- **Frontend:** Vercel (Edge Caching, Global CDN, static optimization)
- **Backend:** Render or Railway (FastAPI ASGI Workers)
- **Database:** Supabase (Managed PostgreSQL + Connection Pooling)

---

## Phase 1: Database (Supabase)

Supabase provides an extremely fast, managed PostgreSQL environment with built-in pgBouncer connection pooling—essential for FastAPI's `asyncpg` concurrency.

1. Create a new project on [Supabase](https://supabase.com).
2. Navigate to **Project Settings > Database** and copy the **Connection String (URI)**.
3. Replace `[YOUR-PASSWORD]` with the actual database password.
4. Update your backend `.env` file with this string. Make sure it begins with `postgresql+asyncpg://` for the Python driver compatibility.

> [!TIP]
> Ensure you enable **Connection Pooling** in Supabase settings and use the pooling connection string (port 6543) for the backend to prevent connection exhaustion.

---

## Phase 2: Backend (Render / Railway)

FastAPI runs exceptionally well on Render or Railway, which auto-scale Python containers.

### Render Deployment Steps

1. Create a **New Web Service** on Render and connect your GitHub repository.
2. Set the Root Directory to `backend`.
3. Set the Build Command:

   ```bash
   pip install -r requirements.txt
   ```

4. Set the Start Command:

   ```bash
   # Gunicorn is required in production for managing Uvicorn workers
   gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT
   ```

5. **Environment Variables**:
   Add all keys from your local `.env`:
   - `DATABASE_URL` (From Supabase)
   - `GROQ_API_KEY` (From Groq)
   - `NEWSAPI_KEY` (From NewsAPI)
   - `STRIPE_SECRET_KEY` (From Stripe)
   - `ALLOWED_ORIGINS` = `https://your-frontend-domain.vercel.app`

> [!IMPORTANT]
> Change your `SECRET_KEY` and `PAYMENT_GATEWAY_SECRET` to secure, random 64-character strings before deploying. Never use the local defaults in production.

---

## Phase 3: Frontend (Vercel)

Vercel is the industry standard for React/Vite applications, automatically serving files from global Edge CDNs.

1. Import your GitHub repository to a new Vercel project.
2. Set the Root Directory to `frontend`.
3. Vercel will auto-detect Vite. Ensure the settings are:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Environment Variables**:
   - `VITE_API_BASE_URL` = `https://your-render-app-name.onrender.com/api`
5. Click **Deploy**.

> [!CAUTION]
> Ensure your `VITE_API_BASE_URL` uses `https://` and has no trailing slash. Do not rely on local proxy configurations (`/api`) once deployed.

---

## Post-Deployment Verification

1. **CORS Handshake**: Open the deployed Vercel frontend. Open the Network tab. Login and verify that `OPTIONS` preflight requests succeed and your Render backend accepts the origin.
2. **Database Migrations**: Because `app.main.py` uses `Base.metadata.create_all` during the startup lifespan, your tables will auto-generate on Render's first successful boot. Verify this by creating a test user.
3. **Analytics Integrity**: Ensure the global error boundary is not triggering and that React chunks are loading cleanly across the Vercel CDN.
