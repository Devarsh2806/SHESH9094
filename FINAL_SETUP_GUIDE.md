# FINAL_SETUP_GUIDE.md

## SHESH9094 - Final Manual Testing & Handoff Guide

This guide ensures a 100% success rate for your final manual project evaluation. It details the exact steps for you (Admin) and your brother (Aspirant User).

## 🕒 Preparation

1. Ensure both devices are on the same Wi-Fi network.
2. Ensure you have two terminals open on your main machine.

---

## 🚀 Step 1: Launch Services

### Window 1: Backend (FastAPI)

```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --host 0.0.0.0 --port 8000
```

*Note: Using `--host 0.0.0.0` allows your brother to connect.*

### Window 2: Frontend (React/Vite)

```powershell
cd frontend
npm run dev -- --host
```

*Note: Using `--host` makes the UI accessible at `192.168.29.111:5173`.*

---

## 👤 Step 2: User Registration

### For You (The Admin)

1. Open `http://localhost:5173` in your browser.
2. **Register** a new account (use your official email).
3. **Login** successfully.
4. Close the browser but do NOT stop the terminals.

### For Your Brother (The User)

1. On his device, open: **`http://192.168.29.111:5173`**
2. **Register** as a "UPSC Aspirant".
3. **Login** and explore the "Initial Discovery Feed".

---

## 🛡️ Step 3: Elevate Yourself to Admin

To gain full "Project Founder" rights, you need to set your account as an admin in the database.

1. Open a new terminal.
2. Run the SQLite CLI:

   ```powershell
   sqlite3 backend/shesh9094_dev.db
   ```

3. Run the following SQL command (replace your email):

   ```sql
   UPDATE users SET is_admin = 1 WHERE email = 'your-email@example.com';
   .exit
   ```

4. Now, refresh your browser at `http://localhost:5173`. You will now have access to the **Admin Intelligence Dashboard**.

---

## 🧠 Step 4: The Intelligence Pipeline Test

1. From your **Admin Dashboard**, click on **"Trigger Intelligence Pipeline"**.
2. This will start the dual-feed scraper (BBC Tech & Times of India Polity).
3. Wait ~30 seconds for the AI summarize and analysis.
4. **On Your Brother's Device**: Have him refresh his feed. He should see the **AI-Summarized**, **Bilingual**, and **Credibility-Scored** news items appearing in real-time.

---

---

## 🚀 BEYOND THE VIVA: THE UNICORN HANDOFF (2026–2030)

Once the academic evaluation is complete, the setup process for SHESH9094 transitions from local development to global scaling:

### 1. The Global Sovereign Deployment

Move beyond `localhost` to a distributed Anycast network on AWS/GCP, ensuring that your intelligence node is accessible within 100ms from 195+ countries.

### 2. The Multi-Model GPU Cluster

Transition from HuggingFace free APIs to dedicated H100 GPU clusters. This allows the system to self-host its 50+ AI features, achieving total intellectual sovereignty.

### 3. The WebXR Immersive Environment

Initialize the 3D knowledge exploration layer using Three.js and A-Frame, allowing users to "walk through" news clusters in a physical-virtual 3D space.

### 4. The Decentralized DAO Handoff

Shift the core governance and credibility scoring from a central admin to a community-led DAO on the Polygon network, ensuring that SHESH9094 remains an immutable, impartial news oracle for the next decade.

---

*SHESH9094 — Moving Information to Mastery.*
*Document Version: 1.1 — Future Scale Ready*
