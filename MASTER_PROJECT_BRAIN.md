# 🧠 SHESH9094 — MASTER PROJECT BRAIN

## Complete Intelligence Synthesis | All 26 Markdown Files Ingested

### Generated: 2026-05-14 | Principal Staff Engineer

---

## 1. BUSINESS IDENTITY

| Field | Detail |
|-------|--------|
| Project Name | SHESH9094 — AI-Powered Multilingual News Intelligence Platform |
| Tagline | "Your AI-Powered Knowledge Companion for Civil Services & Beyond" |
| Target Market | 130 Million Indian users (UPSC aspirants, students, educators, professionals) |
| Revenue Model | Freemium (free tier + premium ₹999/month) |
| Valuation Target | $1 Trillion (Phase 2 startup launch) |
| GTU Deadline | April 25, 2026 (Phase 1 complete) |
| Startup Launch | Post April 25, 2026 (Phase 2) |
| Super Admin | <devmontu.43@gmail.com> (IMMUTABLE) |

---

## 2. USER ROLES & PERMISSIONS

| Role | Access Level | Key Features |
|------|-------------|-------------|
| Visitor | Public pages only | Landing, pricing, features |
| INITIALIZING_NODE | Post-register, pre-onboard | Only onboarding |
| STUDENT | Full authenticated | UPSC, exams, workspace, AI |
| ASPIRANT | Upgraded student | Advanced exam tools |
| EXPERT | Professional | Research, knowledge graph |
| SCHOLAR | Academic | All premium features |
| JOURNALIST | Writer | Source intelligence, story tracker |
| TEACHER | Educator | Classroom, quiz generator |
| MARKET_WATCHER | Trader | Full market module |
| ADMIN | is_admin=True | Admin dashboard (all except super) |
| SUPER_ADMIN | is_super_admin=True | God-mode: <devmontu.43@gmail.com> only |

---

## 3. COMPLETE FEATURE INVENTORY (Source of Truth)

### Phase 1 Features (GTU — MUST COMPLETE)

#### A. Public Zone (5 screens)

- ✅ Landing / Download Hub (SCREEN 001)
- ✅ Login (SCREEN 006)
- ✅ Register (SCREEN 007)
- ❌ Forgot Password with email delivery (SCREEN 008)
- ❌ Email Verification Pending (SCREEN 009)
- ⚠️ Features Overview (SCREEN 002)
- ⚠️ Pricing Page (SCREEN 003)
- ⚠️ About (SCREEN 004)
- ❌ Trust & Methodology (SCREEN 005)

#### B. Onboarding (9 screens)

- ✅ Role Selection (Step 1)
- ✅ Goals (Step 2)
- ✅ Country Selection — 195 countries (Step 3)
- ✅ Language Selection — all world languages (Step 4)
- ❌ Age Input (Step 5)
- ✅ Interest Map (Step 6)
- ✅ Theme Selection (Step 7)
- ❌ Workspace Scaffold — auto-creates folders (Step 8)
- ❌ Welcome / "Hub is Ready" screen (Step 9)

#### C. Dashboard (SCREEN 020)

- ✅ Personalized feed
- ✅ Breaking news strip
- ❌ Smart Summary Strip (AI 5-item digest)
- ❌ Trending tabs (Global/National/Local/MyTopics/Exam/Business/Defence/Tech)
- ❌ AI Digest Widget (3-min / 10-min / Exam focus modes)
- ❌ Right Intelligence Sidebar (desktop)
- ❌ WebSocket real-time updates

#### D. Article Detail (SCREEN 021)

- ✅ Full article view
- ✅ Credibility score
- ✅ AI summary
- ✅ Bookmark/save
- ❌ Reading progress bar (scroll-based)
- ❌ Floating Action Toolbar (sticky left)
- ❌ Text selection popup (highlight/note/define/flashcard)
- ❌ Story development timeline
- ❌ Source comparison panel
- ❌ Key entities panel
- ❌ Audio reading mode with player

#### E. Trending (SCREENS 022-023)

- ⚠️ Basic trending page (SCREEN 022) — no local/global split
- ❌ Local Trending (SCREEN 022 — country-specific)
- ❌ Global Trending (SCREEN 023 — worldwide)
- ❌ Journalism type badges (BREAKING/DEVELOPING/EXCLUSIVE/etc.)
- ❌ World heat map (D3.js choropleth)
- ❌ Cross-country story comparison

#### F. Share Market (SCREEN 029-030)

- ⚠️ Basic page exists (ShareMarket.tsx)
- ⚠️ Market indices with random simulation (NOT real data)
- ❌ Real market data (yfinance integration needed)
- ❌ Stock/ETF detail page (SCREEN 030)
- ❌ Watchlist manager
- ❌ TradingView Lightweight Charts
- ❌ AI sentiment score for stocks
- ❌ Technical indicators

#### G. Sports (SCREEN 027-028)

- ⚠️ Basic sports feed exists
- ⚠️ Sports calendar with computed statuses
- ❌ Per-sport hub page
- ❌ Cricket ball-by-ball scores
- ❌ Football live scores
- ❌ AI match preview/analysis

#### H. Workspace (SCREENS 035-038)

- ✅ Basic workspace home
- ✅ Notes (basic text)
- ✅ Flashcards with SM-2
- ✅ Saved articles
- ❌ Folder tree with drag-reorder
- ❌ Rich text editor (TipTap)
- ❌ Auto-save with version history
- ❌ Offline support (IndexedDB)
- ❌ Highlights manager
- ❌ Research dossier builder
- ❌ Timeline builder
- ❌ PDF/DOCX export

#### I. Exam Hub (SCREEN 039)

- ✅ Basic exam hub
- ✅ UPSC practice questions
- ✅ PYQ database page
- ✅ Essay practice
- ❌ Syllabus coverage heatmap
- ❌ Mock test engine (timer, negative marking)
- ❌ Interview prep with AI
- ❌ Answer writing practice

#### J. Knowledge Hub (SCREEN 040)

- ✅ Basic knowledge hub
- ✅ Today's Special
- ❌ 3D Knowledge Graph (Three.js — file exists but route/integration unclear)
- ❌ Reports & Indices library
- ❌ Awards & Honours tracker

#### K. Journalism Hub (SCREEN 042)

- ❌ No route in App.tsx (directory exists but orphaned)
- ❌ Press Freedom Tracker
- ❌ Media Bias Observatory
- ❌ Investigative tools

#### L. Teacher Hub (SCREEN 041)

- ❌ No route in App.tsx (directory exists but orphaned)
- ❌ Classroom management
- ❌ Quiz creator
- ❌ Assignment system

#### M. AI Assistant (SCREEN 043)

- ✅ Basic AI assistant (AIAssistant.tsx + /counselor/chat)
- ❌ Context injection from article
- ❌ Multi-step research mode
- ❌ Query suggestions

#### N. 3D Knowledge Graph (SCREEN 044)

- ⚠️ /discovery/matrix endpoint exists
- ❌ Full Three.js 3D explorer page

#### O. History Page (SCREEN 045)

- ❌ Missing completely

#### P. Profile (SCREEN 046-047)

- ✅ Basic profile page
- ❌ GitHub-style activity grid (365-day)
- ❌ Reading statistics with charts
- ❌ Achievements & badges
- ❌ Public reading lists
- ❌ Other user profile view

#### Q. Settings (SCREEN 048)

- ✅ Basic settings page
- ❌ 24-theme picker with live preview
- ❌ All 195 countries in dropdown
- ❌ All world languages
- ❌ Privacy controls (GDPR)
- ❌ Security page (2FA management)
- ❌ Notification settings (full)
- ❌ Integrations section

#### R. Source Intelligence (SCREEN 049)

- ⚠️ SourceHub.tsx exists (basic)
- ❌ Source detail page
- ❌ Source comparison tool
- ❌ Source watchlist

#### S. Search (SCREEN 050)

- ⚠️ Basic ILIKE search
- ❌ Full-text search (FTS indexes needed)
- ❌ Semantic search (vector embeddings)

#### T. Admin Dashboard (SCREENS 052-065)

- ✅ Basic admin panel (users, stats)
- ❌ Content management
- ❌ Feature flags system
- ❌ Scraper health monitoring
- ❌ Revenue dashboard
- ❌ Security audit log
- ❌ Live system metrics (WebSocket)
- ❌ Announcement system

### Phase 2 Features (Post-GTU — Implement Progressively)

- ❌ Download Hub (Multi-platform)
- ❌ Free Library (Open Library integration)
- ❌ Novel Reading Module
- ❌ Local/Global Trending (dual system)
- ❌ Super Admin Panel (extended)
- ❌ GitHub-level Profile
- ❌ Reddit+Notion Settings
- ❌ History Page
- ❌ Advanced Notes (TipTap)
- ❌ Real Payments (Razorpay/Stripe)
- ❌ 195 Countries + All Languages
- ❌ PWA (manifest + service worker)

---

## 4. ARCHITECTURE BRAIN MAP

```
┌──────────────────────── ENTRY TIER ────────────────────────────┐
│  shesh9094.com → Vercel (Frontend, React 19 + Vite 8)         │
│  PWA Manifest + Service Worker (offline support)               │
└───────────────────────┬────────────────────────────────────────┘
                        │ HTTPS + JWT Bearer
┌───────────────────────▼────────────────────────────────────────┐
│  shesh9094-api.railway.app → FastAPI 0.110 (Python 3.11)       │
│  Rate Limiting → CORS → Security Headers → Exception Handling  │
│  Auth: HS256 JWT (upgrade to RS256 needed)                     │
└───────────────────────┬────────────────────────────────────────┘
                        │ asyncpg + SSL
┌───────────────────────▼────────────────────────────────────────┐
│  Supabase PostgreSQL 16 (primary data store)                   │
│  Redis/Upstash (cache — NOT CONFIGURED YET)                   │
│  Elasticsearch (search — NOT CONFIGURED YET)                   │
└────────────────────────────────────────────────────────────────┘
              ↕ External Services
  Groq + Gemini + HuggingFace (AI)
  RSS feedparser (news ingestion)
  NewsAPI (breaking news)
  yfinance (market data — TODO)
  CricAPI (cricket — TODO)
  football-data.org (football — TODO)
  TheSportsDB (all sports — TODO)
  gTTS (text-to-speech)
  SendGrid/SMTP (email — TODO)
```

---

## 5. CRITICAL MISSING IMPLEMENTATIONS (Priority Order)

### P0 — Release Blockers

1. **CORS includes production URL** ✅ FIXED
2. **Captcha doesn't expose answer** ✅ FIXED
3. **/news/process requires auth** ✅ FIXED
4. **make-admin restricted to super admin** ✅ FIXED
5. **API keys must be rotated** — MANUAL ACTION REQUIRED
6. **SECRET_KEY must be cryptographically random** — MANUAL ACTION REQUIRED

### P1 — GTU Evaluation Critical

7. **PWA manifest** — enables installability requirement
2. **Journalism type badges on article cards** — documented requirement
3. **Market data via yfinance** — replace random simulation
4. **News search query max_length** — security hardening
5. **Rate limiting on AI endpoints** — cost protection
6. **Password complexity on registration** — security
7. **Email verification flow** — documented requirement (Screen 009)
8. **Forgot password email** — documented requirement (Screen 008)
9. **Trending local/global split** — documented screens 022/023

### P2 — Quality & Completeness

16. FTS indexes on articles table
2. Proper Alembic migrations
3. Workspace auto-scaffold on onboarding
4. Reading progress bar on articles
5. Source detail page
6. GitHub-style profile activity graph
7. 24-theme system in settings

### P3 — Phase 2 Features

23. TipTap rich text editor in notes
2. Offline workspace (IndexedDB)
3. Real payment gateway
4. 3D Knowledge Graph page
5. History page
6. Library module with real books

---

## 6. RELATIONSHIP GRAPH

```
User ──────────────────────── has_many ──► Bookmarks
     ──────────────────────── has_many ──► Notes
     ──────────────────────── has_many ──► Flashcards
     ──────────────────────── has_many ──► ActivityLogs
     ──────────────────────── has_one  ──► UserSettings
     ──────────────────────── has_one  ──► UserProfile
     ──────────────────────── many_to_many ──► Categories (interests)

Article ───────────────────── has_many ──► Bookmarks
        ───────────────────── has_many ──► Flashcards
        ───────────────────── belongs_to ──► Source
        ───────────────────── many_to_many ──► Categories

Category ──────────────────── many_to_many ──► Articles
         ──────────────────── many_to_many ──► Users

Source ────────────────────── has_many ──► Articles

UserSettings ────────────── belongs_to ──► User
UserProfile  ────────────── belongs_to ──► User
Bookmark     ────────────── belongs_to ──► User, Article
Flashcard    ────────────── belongs_to ──► User, Article
ActivityLog  ────────────── belongs_to ──► User
```

---

## 7. IDENTIFIED CONTRADICTIONS & INCONSISTENCIES

| # | Contradiction | Doc A | Doc B | Resolution |
|---|---------------|-------|-------|-----------|
| 1 | JWT algorithm: RS256 vs HS256 | 3ROADMAP.md Week 6 | .env ALGORITHM=HS256 | Use HS256 (implemented), upgrade to RS256 in Phase 2 |
| 2 | React version: 18 vs 19 | 3ROADMAP.md | package.json | React 19 is installed (newer than spec) |
| 3 | Vite version: 5 vs 8 | 3ROADMAP.md | package.json | Vite 8 installed (newer) |
| 4 | TipTap not installed | 3ROADMAP.md Week 11 | package.json | Add TipTap for Phase 1 completion |
| 5 | Celery in requirements not installed | 3ROADMAP.md Week 5 | requirements.txt | Worker stubs only |
| 6 | Elasticsearch not installed | 3ROADMAP.md Week 7 | requirements.txt | Not configured |
| 7 | production_schema.sql missing columns | SQL file | ORM models | ORM is authoritative |
| 8 | Admin "any admin can make-admin" | admin/routes.py | 16PHASE2_ROADMAP | Fixed: now super admin only |
| 9 | Social login returns 501 | auth/routes.py | 14APP_FLOW | Documented limitation, acceptable |
| 10 | Token expiry 7 days | config.py | 14APP_FLOW (30 days) | Update to 30 days for "Remember me" |

---

## 8. ASSUMPTIONS (INFERRED)

1. The GTU evaluation will be done locally (localhost) — production deployment is secondary
2. Real-world news articles will be seeded from RSS at startup
3. Market data simulation is acceptable for GTU evaluation (real yfinance is Phase 2)
4. Social login (Google/GitHub) is a "coming soon" feature for GTU evaluation
5. Payment processing is a stub — no real money involved during GTU
6. Email delivery is documented as TODO — no SMTP configured
7. The 130M user architecture is documented but not deployed (Phase 2)
8. Blockchain/IPFS is a stub module (phase 2 scope)
9. Celery/Redis background workers are not active (synchronous processing only)
10. TipTap editor is Phase 2 (basic textarea is acceptable for GTU)

---

## 9. HIDDEN REQUIREMENTS (INFERRED FROM DOCS)

1. **PWA installability**: Docs mandate it for all 7 platforms — need manifest.json + sw.js
2. **Journalism type badges**: Every article card must show badge type (BREAKING/ANALYSIS/etc.)
3. **Live date/time sync**: Dashboard must show real current time, updating every minute
4. **Trending score calculation**: Must be velocity × credibility × recency (not just recency)
5. **Article published both relative and absolute**: "2 hours ago" AND "April 23 at 12:30 IST"
6. **Country change = immediate feed refresh**: Not documented in code, inferred from UX spec
7. **Onboarding cannot be bypassed on first login**: Role guard enforces /onboarding
8. **Admin actions must be logged to immutable audit trail**: AdminLog model needed
9. **WebSocket for breaking news**: Dashboard spec requires WebSocket connection
10. **Auto-scroll infinite feed**: Intersection Observer at 80% scroll

---

## 10. SCOPE BOUNDARIES (PHASE 1 vs PHASE 2)

### Phase 1 (GTU — NOW)

✅ Complete authentication system
✅ Live RSS news feed (50+ sources)
✅ AI summarization/translation via Groq/Gemini
✅ UPSC exam hub (basic)
✅ Workspace (notes, flashcards, bookmarks)
✅ Admin panel (basic CRUD)
✅ Market intelligence (simulated data)
✅ Sports intelligence (RSS-based)
✅ Settings & Profile
✅ PWA manifest (for installability score)

### Phase 2 (Startup — Post-April 25)

❌ TipTap rich text editor
❌ Real market data (yfinance)
❌ Real payment gateway (Razorpay)
❌ Email delivery (SendGrid)
❌ WebSocket real-time features
❌ Elasticsearch semantic search
❌ Celery background workers
❌ Native Android APK
❌ Novel reading module
❌ Collaborative editing (CRDT)
❌ Federated learning
❌ Blockchain source verification

---

*MASTER_PROJECT_BRAIN.md — Single Source of Truth*
*All 26 markdown files ingested and synthesized*
*Last Updated: 2026-05-14*
