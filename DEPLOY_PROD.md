# DEPLOY_PROD.md

## 🛡️ SHESH9094: The Deployment Bible (Production Ready)

Your codebase is now hardened and "One-Click" ready for deployment. Follow these "Genesis" steps to go live.

---

## 1. 🗄️ Database Genesis (Supabase)

1. **Sign Up**: Create an account at [Supabase.com](https://supabase.com).
2. **New Project**: Create a project named `SHESH9094-DB`.
3. **Schema setup**:
    - Go to **SQL Editor** in the side nav.
    - Open `production_schema.sql` from your local folder.
    - Copy the contents and paste them into the Supabase SQL editor.
    - Click **Run**.
4. **Connect**:
    - Go to **Project Settings** > **Database**.
    - Copy the **Connection String** (Transaction mode, Port 6543). Save this for Railway.

---

## 2. ⚙️ Backend Genesis (Railway)

1. **Sign Up**: Create an account at [Railway.app](https://railway.app).
2. **New Project**: Select **Deploy from GitHub repo**.
3. **Link Repo**: Grant access to your `SHESH9094` repository.
4. **Configure Service**:
    - Railway will detect the folder. Set the **Root Directory** to `/backend`.
5. **Environment Variables**:
    - Go to the **Variables** tab.
    - Add everything from your local `backend/.env.production.template`:
      - `DATABASE_URL`: (Your Supabase string)
      - `HF_TOKEN`: (Your HuggingFace token)
      - `JWT_SECRET`: (Random secure string)
      - `ALLOW_ORIGINS`: `*` (or your future Vercel URL)
6. **Deploy**: Railway will build and provide a **Public URL** (e.g., `shesh-api.up.railway.app`).

---

## 3. 🌐 Frontend Genesis (Vercel)

1. **Sign Up**: Create an account at [Vercel.com](https://vercel.com).
2. **New Project**: Import your `SHESH9094` repository.
3. **Configure**:
    - **Root Directory**: Set to `/frontend`.
    - **Build Command**: `npm run build`.
    - **Output Directory**: `dist`.
4. **Environment Variables**:
    - Under **Settings** > **Environment Variables**, add:
      - `VITE_API_BASE_URL`: `[YOUR_RAILWAY_URL]/api`
5. **Deploy**: Click **Deploy**. Vercel will give you your final live production link!

---

## 4. 📱 App Installation (PWA)

Once your Vercel link is live:

1. Open the link on your Smartphone or Desktop browser.
2. **iOS**: Tap "Share" > **"Add to Home Screen"**.
3. **Android/Windows**: Tap the **"Install"** prompt in the address bar.
4. **SHESH9094** is now a standalone app on your device!

---

## 5. 🔍 Post-Launch Verification

- Visit `[YOUR_VERCEL_URL]/health` to check frontend status.
- Visit `[YOUR_RAILWAY_URL]/health` to check backend status (should return `{"status": "healthy"}`).

---

## 🚀 FUTURE DEPLOYMENT ARCHITECTURE (THE UNICORN SCALE)

As SHESH9094 scales towards its 130M user goal, the infrastructure will transition to:

1. **Global Kubernetes (K8s) Clusters**: Moving from Railway/Vercel to multi-region AWS/GCP clusters for sub-100ms global latency.
2. **Sovereign GPU Nodes**: Deploying dedicated H100 GPU clusters to self-host fine-tuned Llama-3 and Vision-LLM models, eliminating 3rd-party API dependencies.
3. **Decentralized Edge Storage**: Utilizing Filecoin/IPFS for large-scale archival of verified intelligence artifacts, ensuring historical immutability.
4. **Anycast Global CDN**: Implementing a custom Anycast network for 2G-optimized delivery of news to the most remote corners of the globe.

---

*SHESH9094 — Moving Information to Mastery.*
*Document Version: 1.1 — Future Scale Ready*
