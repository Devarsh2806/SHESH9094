# SHESH9094 Production Deployment Blueprint

## The "Day 1" Global Strategy Control File

---

### 1. Cloud Infrastructure Targets

| Layer | Provider | Strategy |
| :--- | :--- | :--- |
| **Frontend** | Vercel | Global CDN + Edge Functions (Auto-scaling). |
| **Backend API** | Railway.app | Persistent Python environment with auto-health checks. |
| **Database** | Neon PostgreSQL | Managed PostgreSQL with serverless scaling and branching. |
| **AI Inference** | Groq Cloud | Sub-second latency for Truth-Tech extraction. |

---

### 2. The Production Environment Variable Master List (`.env.production`)

Add these to your **Railway > Variables** and **Vercel > Environment Variables**:

| Variable | Recommended Production Value |
| :--- | :--- |
| `ENV` | `production` |
| `DATABASE_URL` | `postgresql+asyncpg://[USER]:[PASS]@[NEON_HOST]/neondb?sslmode=require` (From Neon) |
| `SECRET_KEY` | [GENERATE A NEW 64-CHAR RANDOM STRING] |
| `ALLOWED_ORIGINS` | `https://shesh9094.vercel.app` (Lock this for security!) |
| `GROQ_API_KEY` | [Your Groq production key] |
| `HUGGINGFACE_API_KEY` | [Your HF token with write access] |
| `STRIPE_SECRET_KEY` | `sk_live_...` (From Stripe Dashboard) |
| `VITE_API_URL` | `https://shesh9094-production.up.railway.app` |

---

### 3. Day 1 Launch Checklist (Ahmedabad Launchpad)

- [ ] **DB Migration**: Run `alembic upgrade head` on the production database.
- [ ] **Security Protocol**: Ensure `HSTS` and `CSP` headers are active in `backend/main.py`.
- [ ] **SSL Verification**: Verify the padlock icon on the live Vercel URL.
- [ ] **Stripe Webhooks**: Configure the Stripe Webhook URL to point to `.../api/payments/webhook`.
- [ ] **Admin Activation**: Manually set your account to `is_admin=True` in the production DB shell.

---

### 4. Zero-Cost Maintenance Strategy

As a bootstrapped Ahmedabad founder, use these commands to monitor costs:

- **Daily Check**: Verify HuggingFace Inference usage levels.
- **Log Audit**: Check Railway logs for 500 errors caught by the **Sentinel Middleware**.
- **Backup**: Run a weekly `pg_dump` against the Neon PostgreSQL database.

---
> [!WARNING]
> **Production Security**: Once you launch worldwide, never change your `SECRET_KEY` without a proper token migration strategy, as it will log out every user on the platform.
