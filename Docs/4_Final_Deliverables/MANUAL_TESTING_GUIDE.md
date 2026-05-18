# 🧪 SHESH9094: Manual Testing & Configuration Guide

This guide ensures your platform is configured with "Platinum" intelligence and provides a structured checklist for your final manual audit.

---

## 🔑 1. API Key Provisioning (Free Tier)

To enable the full AI Intelligence Cluster, you need to obtain the following free keys. SHESH9094 is optimized to stay within these free limits.

| Service | Purpose | Link to Get Key |
| --- | --- | --- |
| **NewsAPI** | Real-time global news aggregation | [newsapi.org/register](https://newsapi.org/register) |
| **HuggingFace** | Summarization & Translation models | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) |
| **Groq Cloud** | Llama3 for rapid MCQ generation | [console.groq.com/keys](https://console.groq.com/keys) |
| **Gemini AI** | Secondary OCR & Analysis | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |

> [!TIP]
> After getting your keys, copy them into the `backend/.env` file. If the file doesn't exist, I will help you create it in the next step.

---

## 🏛️ 2. PostgreSQL Activation

Since you are using a **Live PostgreSQL instance**, ensure your `DATABASE_URL` in `.env` is formatted correctly:
`DATABASE_URL="postgresql+asyncpg://USER:PASS@HOST:PORT/DBNAME?ssl=require"`

---

## 🚀 3. Manual Testing Checklist (The 10-Step Audit)

Perform these steps in order to simulate a "100/100 Marks" evaluator experience.

### Phase A: Identity & Onboarding

- [ ] **Step 1: Citizen Registration**: Register a new account at `http://localhost:8000/register`.
- [ ] **Step 2: Onboarding Loop**: Complete the role-selection (Aspirant vs Expert) and interest mapping.
- [ ] **Step 3: Preference Persistence**: Verify that after refresh, your selected interests are still prioritized.

### Phase B: Intelligence Discovery

- [ ] **Step 4: The Sentinel Feed**: Verify that news articles are loading with **Credibility Scores**.
- [ ] **Step 5: Explainable AI (XAI)**: Click on a "Bias Spectrum" card and verify the explanation text.
- [ ] **Step 6: Multilingual Pivot**: Change the app language to a regional focus (e.g., Hindi/Tamil context) and check the feed.

### Phase C: Workspace & Exam Engine

- [ ] **Step 7: Knowledge Sovereignty**: Bookmark an article and verify it appears in your **Workspace Dashboard**.
- [ ] **Step 8: Flashcard Synthesis**: Generate a flashcard from an article and test the "Spaced Repetition" flow.
- [ ] **Step 9: Syllabus Mapping**: Check if an article correctly highights

### Phase D: Administrative Strategy (Admin Mode)

- [ ] **Step 10: Governance Dashboard**: (After running the Promotion Script) Access the Admin panel and verify you can view global news ingestion metrics.

---

## 🛡️ 4. Ready for Handover?

Once these 10 steps pass, SHESH9094 is officially mission-ready for your April 25 submission.
