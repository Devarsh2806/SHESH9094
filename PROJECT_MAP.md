# 🗺️ SHESH9094 — PROJECT MAP

**Production-Grade Architecture Discovery Report**
Generated: 2026-05-14 | Auditor: Principal Staff Engineer / SDET

---

## 1. ARCHITECTURE OVERVIEW

```
┌──────────────────────── CLIENT TIER ──────────────────────────────┐
│  React 19 (Vite 8) + TypeScript 6 + TailwindCSS 4                │
│  Redux Toolkit + React Query v5 + Framer Motion v12               │
│  Lazy-loaded pages (40+ routes) + ErrorBoundary + GlobalLoader    │
└───────────────────────────┬───────────────────────────────────────┘
                            │ HTTPS + JWT Bearer + axios 15s timeout
┌───────────────────────────▼───────────────────────────────────────┐
│              FastAPI 0.110 — Async Python 3.11                    │
│  Middleware: CORSMiddleware → _RequestTimingMiddleware             │
│  Exception Handlers: HTTP + Validation + Global Catch-All         │
│  JWT (HS256 / python-jose) | bcrypt (passlib)                     │
└───────────────────────────┬───────────────────────────────────────┘
                            │ asyncpg / SQLAlchemy 2.0 async ORM
┌───────────────────────────▼───────────────────────────────────────┐
│  Supabase PostgreSQL 16 (direct port 5432 + pool)                 │
│  SQLite fallback DBs present (shesh9094_dev.db, test_prod.db)     │
│  Redis: Optional (REDIS_URL not set — no caching active)          │
└───────────────────────────────────────────────────────────────────┘
                   External Services
         HuggingFace Inference API | Groq | Google Gemini
         NewsAPI | RSS feedparser | gTTS
```

---

## 2. BACKEND MODULE MAP

### `/backend/app/` Directory

```
app/
├── main.py               # FastAPI app, CORS, middleware, lifespan, health, SPA fallback
├── api/
│   ├── __init__.py       # api_router — registers ALL sub-routers
│   ├── deps.py           # get_current_user / get_current_active_user / get_current_admin / get_current_super_admin
│   ├── auth/
│   │   ├── routes.py     # POST /auth/register, /auth/login, GET /auth/me, /auth/captcha, POST /auth/forgot-password, /auth/social-login
│   │   └── onboarding.py # POST /onboarding/calibrate
│   ├── news/
│   │   └── routes.py     # GET /news/feed, /news/live, /news/breaking, /news/today-special, /news/search, /news/article/{id}, POST /news/process/{id}
│   ├── workspace/
│   │   ├── bookmarks.py  # GET/POST /workspace/bookmarks/
│   │   ├── flashcards.py # GET /workspace/flashcards/due, POST /workspace/flashcards/review/{id}
│   │   └── notes.py      # GET/POST/PATCH /workspace/notes/
│   ├── exam/
│   │   └── upsc.py       # GET /exam/upsc/syllabus, /exam/upsc/practice/{subject}
│   ├── social/
│   │   ├── routes.py     # GET/POST /social/comments
│   │   └── groups.py     # GET /social/groups
│   ├── ai/
│   │   ├── assistant.py  # POST /ai/assistant/chat
│   │   ├── summarize.py  # POST /ai/summarize
│   │   ├── translate.py  # POST /ai/translate
│   │   ├── bias.py       # POST /ai/bias
│   │   ├── ocr.py        # POST /ocr/ingest
│   │   └── flashcard.py  # POST /ai/flashcard/generate
│   ├── ai_advanced.py    # Additional AI endpoints
│   ├── analytics/
│   │   └── routes.py     # GET /analytics/user/reading-stats, POST /analytics/user/log
│   ├── teacher/
│   │   └── classroom.py  # Teacher classroom management
│   ├── admin/
│   │   └── routes.py     # GET/PATCH/DELETE /admin/users, /admin/stats, make-admin, revoke-admin
│   ├── bookmarks.py      # ORPHAN — duplicate? (also in workspace/)
│   ├── counselor.py      # POST /counselor/chat
│   ├── discovery.py      # GET /discovery/trends, /discovery/categories, /discovery/sources, /discovery/matrix
│   ├── knowledge.py      # Knowledge hub endpoints
│   ├── library.py        # GET /library/catalog, /library/search
│   ├── market.py         # GET /market/indices, /market/news
│   ├── media.py          # POST /media/briefing (gTTS audio)
│   ├── payments.py       # POST /payments/subscribe, GET /payments/metrics
│   ├── sockets.py        # WebSocket stub
│   ├── sports.py         # GET /sports/feed, /sports/events
│   ├── user_mgmt.py      # GET/PUT /user/profile, /user/settings
│   └── workspaces.py     # ORPHAN — appears separate from workspace/ module
├── core/
│   ├── config.py         # Pydantic Settings — reads backend/.env
│   ├── database.py       # AsyncSession engine, get_db, verify_db_connection
│   ├── security.py       # get_password_hash, verify_password, create_access_token
│   └── super_admin.py    # enforce_super_admin_flags, guard_super_admin_*
├── models/
│   ├── user.py           # User, UserSettings, UserProfile, ActivityLog
│   ├── article.py        # Article, Category (article_categories assoc table)
│   └── [other models]    # Bookmark, Flashcard, Note, Source, etc.
├── schemas/
│   ├── user_schema.py    # UserCreate, User, Token, AdminUserOut, AdminStats
│   └── article_schema.py # Article Pydantic schema
├── services/
│   ├── ai_service.py         # generate_unified_news_intelligence
│   ├── counselor.py          # AI counselor chat logic
│   ├── discovery.py          # Discovery/trends service
│   ├── flashcard_engine.py   # SM-2 flashcard algorithm
│   ├── history_data.py       # Historical events data (40KB)
│   ├── intelligence_engine.py
│   ├── library_service.py    # Books/resources catalog
│   ├── live_news_service.py  # RSS feedparser + fetch_live_news (37KB)
│   ├── market_service.py     # Financial data service
│   ├── media/                # gTTS audio generation
│   ├── news/                 # News processing pipeline
│   ├── payment_service.py
│   ├── payments.py           # DUPLICATE with payment_service.py?
│   ├── recommendation/       # Recommendation engine stub
│   ├── scraper_service.py    # BeautifulSoup scraper
│   ├── search/               # Search service
│   ├── syllabus_service.py   # UPSC syllabus mapping
│   ├── websocket_manager.py  # WebSocket connection manager
│   └── workspace/            # Workspace business logic
├── blockchain/               # IPFS/blockchain verification (stub)
├── security/                 # Additional security utilities
└── workers/                  # Background task workers (Celery stub)
```

---

## 3. FRONTEND MODULE MAP

### `/frontend/src/` Directory

```
src/
├── App.tsx               # Root router — AnimatePresence + lazy routes
├── main.tsx              # React 19 createRoot + Redux Provider + QueryClient
├── index.css             # Global CSS + CSS variables (22KB design system)
├── api/
│   └── client.ts         # Axios instance + interceptors + all API methods
├── store/
│   ├── index.ts          # Redux store config
│   └── authSlice.ts      # Auth state (token, user, isAuthenticated, isInitializing)
├── types/
│   └── index.ts          # All TypeScript interfaces (User, Article, Note, etc.)
├── components/
│   └── ui/
│       ├── ErrorBoundary.tsx
│       └── GlobalLoader.tsx
├── hooks/                # Custom React hooks
├── animations/           # Framer Motion variants
├── styles/               # Additional CSS modules
├── assets/               # Static assets
└── pages/
    ├── public/
    │   ├── Landing.tsx
    │   ├── About.tsx
    │   ├── Pricing.tsx
    │   └── Features.tsx
    ├── auth/
    │   ├── Login.tsx
    │   └── Register.tsx
    ├── onboarding/
    │   └── OnboardingWizard.tsx
    ├── dashboard/
    │   └── Dashboard.tsx
    ├── feed/
    │   ├── Explore.tsx
    │   └── Trending.tsx
    ├── article/
    │   ├── ArticleDetail.tsx
    │   └── CredibilityDetail.tsx
    ├── categories/
    │   └── CategoriesHub.tsx
    ├── sources/
    │   └── SourceHub.tsx
    ├── knowledge/
    │   ├── KnowledgeHub.tsx
    │   └── TodaysSpecial.tsx
    ├── ai/
    │   └── AIAssistant.tsx
    ├── workspace/
    │   ├── WorkspaceHome.tsx
    │   ├── Notes.tsx
    │   ├── Flashcards.tsx
    │   └── SavedArticles.tsx
    ├── exam/
    │   ├── ExamHub.tsx
    │   ├── InterviewPrep.tsx
    │   ├── PYQDatabase.tsx
    │   └── EssayPractice.tsx
    ├── social/
    │   └── StudyGroups.tsx
    ├── settings/
    │   ├── Settings.tsx
    │   └── Profile.tsx
    ├── admin/
    │   └── AdminDashboard.tsx
    ├── market/
    │   └── ShareMarket.tsx
    ├── library/
    │   └── Library.tsx
    ├── sports/
    │   └── Sports.tsx
    ├── services/
    │   ├── Counselor.tsx
    │   ├── Discovery.tsx
    │   ├── Syllabus.tsx
    │   └── Briefing.tsx
    ├── journalism/           # DIRECTORY EXISTS BUT NO ROUTE IN App.tsx — ORPHAN
    ├── teacher/              # DIRECTORY EXISTS BUT NO ROUTE IN App.tsx — ORPHAN
    └── Workspace.tsx         # Root-level file — DUPLICATE/ORPHAN of workspace/WorkspaceHome.tsx
```

---

## 4. ROUTE INVENTORY

### Backend API Routes (prefix: `/api`)

| Method | Path | Auth Required | Description |
|--------|------|---------------|-------------|
| POST | `/auth/register` | No | User registration |
| POST | `/auth/login` | No | JWT login (form-encoded) |
| GET | `/auth/me` | Bearer | Current user |
| POST | `/auth/social-login` | No | OAuth (501 Not Implemented) |
| GET | `/auth/captcha` | No | Math captcha |
| POST | `/auth/forgot-password` | No | Password recovery (stub — no email sent) |
| POST | `/onboarding/calibrate` | Bearer | Complete onboarding |
| GET | `/news/feed` | No | DB article feed |
| GET | `/news/live` | No | Live RSS feed |
| GET | `/news/breaking` | No | Breaking news |
| GET | `/news/today-special` | No | Today's special content |
| GET | `/news/search` | No | Article search |
| GET | `/news/article/{id}` | No | Article detail |
| POST | `/news/process/{id}` | No | Manual AI trigger |
| GET | `/workspace/bookmarks/` | Bearer | List bookmarks |
| POST | `/workspace/bookmarks/` | Bearer | Toggle bookmark |
| GET | `/workspace/notes/` | Bearer | List notes |
| POST | `/workspace/notes/` | Bearer | Create note |
| PATCH | `/workspace/notes/{id}` | Bearer | Update note |
| GET | `/workspace/flashcards/due` | Bearer | Due flashcards |
| POST | `/workspace/flashcards/review/{id}` | Bearer | Review flashcard |
| GET | `/exam/upsc/syllabus` | Bearer | UPSC syllabus |
| GET | `/exam/upsc/practice/{subject}` | Bearer | Practice questions |
| GET | `/social/comments/{articleId}` | Bearer | Article comments |
| POST | `/social/comments` | Bearer | Post comment |
| GET | `/social/groups` | Bearer | Study groups |
| POST | `/ai/assistant/chat` | Bearer | AI chat |
| POST | `/ai/summarize` | Bearer | Summarize article |
| POST | `/ai/translate` | Bearer | Translate text |
| POST | `/ocr/ingest` | Bearer | OCR image |
| POST | `/ai/flashcard/generate` | Bearer | Generate flashcards |
| GET | `/analytics/user/reading-stats` | Bearer | User analytics |
| POST | `/analytics/user/log` | Bearer | Log action |
| GET | `/discovery/trends` | No | Trending topics |
| GET | `/discovery/categories` | No | Categories |
| GET | `/discovery/sources` | No | Sources |
| GET | `/discovery/matrix` | No | Knowledge graph |
| POST | `/counselor/chat` | Bearer | AI counselor |
| GET | `/library/catalog` | No | Library catalog |
| GET | `/library/search` | No | Library search |
| GET | `/market/indices` | No | Market indices |
| GET | `/market/news` | No | Market news |
| POST | `/media/briefing` | Bearer | Audio briefing |
| POST | `/payments/subscribe` | Bearer | Subscribe |
| GET | `/payments/metrics` | Bearer | Payment metrics |
| GET | `/user/profile` | Bearer | User profile |
| PUT | `/user/profile` | Bearer | Update profile |
| GET | `/user/settings` | Bearer | User settings |
| PUT | `/user/settings` | Bearer | Update settings |
| GET | `/sports/feed` | No | Sports news |
| GET | `/sports/events` | No | Sports events |
| GET | `/admin/stats` | Admin | Platform stats |
| GET | `/admin/users` | Admin | User list |
| GET | `/admin/users/{id}` | Admin | Single user |
| PATCH | `/admin/users/{id}` | Admin | Update user |
| DELETE | `/admin/users/{id}` | Admin | Delete user |
| POST | `/admin/users/{id}/make-admin` | Admin | Grant admin |
| POST | `/admin/users/{id}/revoke-admin` | Admin | Revoke admin |
| GET | `/health` | No | Health check |
| GET | `/api/health` | No | API health check |

### Frontend Routes

| Path | Component | Auth | Notes |
|------|-----------|------|-------|
| `/` | Landing | Public | |
| `/about` | About | Public | |
| `/pricing` | Pricing | Public | |
| `/features` | Features | Public | |
| `/login` | Login | Public-Only | Redirects to /dashboard if authenticated |
| `/register` | Register | Public-Only | |
| `/onboarding` | OnboardingWizard | Auth | |
| `/dashboard` | Dashboard | Protected | |
| `/explore` | Explore | Protected | |
| `/trending` | Trending | Protected | |
| `/articles/:id` | ArticleDetail | Protected | |
| `/credibility/:id` | CredibilityDetail | Protected | |
| `/assistant` | AIAssistant | Protected | |
| `/today` | TodaysSpecial | Protected | |
| `/categories` | CategoriesHub | Protected | |
| `/sources` | SourceHub | Protected | |
| `/knowledge` | KnowledgeHub | Protected | |
| `/exam` | ExamHub | Protected | |
| `/exam/interview` | InterviewPrep | Protected | |
| `/exam/pyq` | PYQDatabase | Protected | |
| `/exam/essay` | EssayPractice | Protected | |
| `/social` | StudyGroups | Protected | |
| `/workspace` | WorkspaceHome | Protected | |
| `/workspace/notes` | Notes | Protected | |
| `/workspace/flashcards` | Flashcards | Protected | |
| `/workspace/saved` | SavedArticles | Protected | |
| `/settings` | Settings | Protected | |
| `/profile` | Profile | Protected | |
| `/admin` | AdminDashboard | Admin Only | |
| `/market` | ShareMarket | Protected | |
| `/library` | Library | Protected | |
| `/sports` | Sports | Protected | |
| `/services/counselor` | Counselor | Protected | |
| `/services/discovery` | Discovery | Protected | |
| `/services/syllabus` | Syllabus | Protected | |
| `/services/briefing` | Briefing | Protected | |
| `*` | Redirect to `/` | — | Catch-all |

---

## 5. DATABASE SCHEMA

### ORM Models (SQLAlchemy)

| Model | Table | Key Columns |
|-------|-------|-------------|
| User | users | id, email, hashed_password, full_name, is_active, is_admin, is_super_admin, is_premium, role_clearance, country_code, preferred_language, current_streak, onboarding_completed |
| UserSettings | user_settings | user_id, theme_preset, focus_mode, ai_summary_level |
| UserProfile | user_profiles | user_id, bio, avatar_url, selected_goal, interest_map, language_matrix, exam_focus, state_focus |
| ActivityLog | activity_logs | user_id, action_type, created_at |
| Article | articles | id, source_id, source_url (UNIQUE), title, content_text, ai_summary, bias_score, credibility, published_at |
| Category | categories | id, name (UNIQUE), description |
| Source | sources | id, name, base_url, region, bias_category, credibility_rank |
| Bookmark | bookmarks | user_id, article_id, collection_id |
| Flashcard | flashcards | user_id, article_id, question, answer, repetition, easiness_factor, interval, next_review_at |
| Note | user_notes | user_id, article_id, title, content, last_edited_at |

### Production Schema (SQL) Additional Tables

| Table | Purpose |
|-------|---------|
| credibility_scores | Multi-dimensional credibility score per article |
| source_reputations | Domain authority, historical accuracy |
| syllabus_targets | UPSC exam syllabus topics |
| practice_questions | MCQ bank |
| user_question_results | User quiz answers |
| workspace_collections | Folder/collection system |
| blockchain_verifications | IPFS hash storage |
| ipfs_records | File CID tracking |
| achievements | Badge definitions |
| user_achievements | User-badge mapping |
| study_groups | Collaborative groups |
| notifications | User notifications |

> **SCHEMA MISMATCH ALERT:** `users` table in `production_schema.sql` does NOT have `is_admin`, `is_super_admin`, `onboarding_completed`, `preferred_language`, or `country_code` columns. The ORM model adds these, but the SQL schema is out of sync.

---

## 6. STATE MANAGEMENT

### Redux Store

| Slice | State | Actions |
|-------|-------|---------|
| authSlice | token, isAuthenticated, user, isInitializing | login, logout, checkSession (async thunk) |

### React Query

- Used for server-state caching in individual page components
- No centralized query client configuration visible beyond default

### Local Storage

- `token` — JWT bearer token
- `user` — Serialized User JSON object

---

## 7. AUTHENTICATION FLOW

```
Register:
  POST /api/auth/register (JSON body: email, password, full_name)
  → Server: hash password, create User + UserSettings + UserProfile
  → Returns: { access_token, token_type, user }
  → Frontend: dispatch login(), store token + user in localStorage

Login:
  POST /api/auth/login (x-www-form-urlencoded: username, password)
  → Server: verify password, auto-enforce super admin
  → Returns: { access_token, token_type, user }
  → Frontend: dispatch login(), redirect to /dashboard

Session Check (on page load):
  GET /api/auth/me (Bearer token)
  → If valid: update user in store
  → If 401: clear localStorage, redirect to /login?session=expired

Logout:
  Frontend: dispatch logout() → clear localStorage, redirect to /login

Protected Routes:
  Check isAuthenticated → if INITIALIZING_NODE role → redirect to /onboarding
  Admin routes: check is_admin || isAdmin flag
```

---

## 8. ENVIRONMENT VARIABLES

### Backend (`backend/.env`)

| Variable | Value | Risk |
|----------|-------|------|
| DATABASE_URL | postgresql+asyncpg://...supabase.co:5432/postgres | ⚠️ REAL CREDENTIALS IN FILE |
| SECRET_KEY | SHESH9094_DIAMOND_SECRET_NODE_2026 | 🔴 WEAK — not cryptographically random |
| ALGORITHM | HS256 | ⚠️ Should be RS256 per docs |
| ACCESS_TOKEN_EXPIRE_MINUTES | 10080 (7 days) | ⚠️ Very long lifetime |
| GOOGLE_API_KEY | AIzaSy... | 🔴 REAL KEY EXPOSED |
| GROQ_API_KEY | gsk_4NFW... | 🔴 REAL KEY EXPOSED |
| HUGGINGFACE_API_KEY | hf_Ppr... | 🔴 REAL KEY EXPOSED |
| NEWSAPI_KEY | 7895064... | 🔴 REAL KEY EXPOSED |
| PAYMENT_GATEWAY_SECRET | SHESH9094_PAYMENT_REPLACE_IN_PROD | ⚠️ Placeholder |
| REDIS_URL | Not set | ℹ️ Redis disabled |
| SUPER_ADMIN_EMAIL | <devmontu.43@gmail.com> | ℹ️ Hardcoded admin |

### Frontend (`frontend/.env`)

| Variable | Purpose |
|----------|---------|
| VITE_API_BASE_URL | API base URL (falls back to <http://127.0.0.1:8000/api>) |

---

## 9. EXTERNAL SERVICES

| Service | Purpose | Status |
|---------|---------|--------|
| Supabase PostgreSQL | Primary DB | Active |
| Google Gemini API | AI generation | Configured |
| Groq API | Fast LLM inference | Configured |
| HuggingFace API | AI models | Configured |
| NewsAPI | News aggregation | Configured (100 req/day limit) |
| RSS feedparser | Free live news | Active (37KB service) |
| gTTS | Text-to-speech | Configured |
| Redis/Upstash | Cache + PubSub | NOT CONFIGURED |
| Elasticsearch | Semantic search | NOT CONFIGURED |
| Celery | Background tasks | NOT CONFIGURED (workers/ stub) |
| Firebase | Push notifications | NOT CONFIGURED |
| Sentry | Error monitoring | NOT CONFIGURED |
| Cloudflare | CDN/DDoS | NOT CONFIGURED (production) |

---

## 10. DEAD CODE / ORPHAN FILES / ISSUES

| File/Module | Issue |
|-------------|-------|
| `backend/app/api/bookmarks.py` | Duplicate of `backend/app/api/workspace/bookmarks.py` |
| `backend/app/api/workspaces.py` | Separate from workspace/ — possible duplication |
| `backend/services/payment_service.py` + `payments.py` | Likely duplication |
| `frontend/src/pages/journalism/` | Directory exists, NO ROUTE in App.tsx |
| `frontend/src/pages/teacher/` | Directory exists, NO ROUTE in App.tsx |
| `frontend/src/pages/Workspace.tsx` | Root-level file, duplicate of workspace/WorkspaceHome.tsx |
| `backend/scratch/` | Development scratch files in production repo |
| `backend/shesh9094_dev.db` | Local SQLite dev DB committed to repo |
| `backend/shesh9094_diamond.db` | Local SQLite DB committed to repo |
| `backend/test_prod.db` | Test SQLite DB committed to repo |
| `backend/reg_test.json` | Test fixture committed to repo |
| `backend/backend_logs.txt` | Log file committed to repo |
| Multiple `test_*.py` files | Test scripts in backend root, not in tests/ |
| `frontend/lint_*.txt` | Build artifacts committed |
| `frontend/build_output*.txt` | Build artifacts committed |
| `generate_*.py` | Script files in project root |
| `slowapi` in requirements.txt | Installed but NOT USED (custom rate limiter used instead) |

---

## 11. DEPENDENCY ANALYSIS

### Backend — Version Concerns

| Package | Version | Risk |
|---------|---------|------|
| fastapi | 0.110.0 | Behind latest (0.115.x) |
| python-jose | 3.3.0 | JWT library — has known ECDSA vulnerability for RS256; HS256 used here is safe |
| passlib[bcrypt] | 1.7.4 | Passlib unmaintained; consider bcrypt directly |
| slowapi | 0.1.9 | Imported but unused (custom rate limiter in main.py) |

### Frontend — Version Concerns

| Package | Version | Risk |
|---------|---------|------|
| react | ^19.2.4 | Cutting-edge — some third-party libs may be incompatible |
| vite | ^8.0.4 | Very new |
| typescript | ~6.0.2 | Very new — may have breaking changes |
| lucide-react | ^1.7.0 | Very new major version |

---

## 12. FEATURE FLAGS

None implemented — no feature flag system exists.

## 13. BACKGROUND JOBS / QUEUES

- `workers/` directory exists but contains stubs only
- Celery is NOT installed in requirements.txt — only referenced in docs
- No Redis URL configured — no queue backend

## 14. MIDDLEWARE CHAIN

1. `CORSMiddleware` (outermost — correct)
2. `_RequestTimingMiddleware` (custom — rate limiting + request logging)
3. Exception Handlers (HTTPException, ValidationError, Exception)

---

*End of PROJECT_MAP.md*
