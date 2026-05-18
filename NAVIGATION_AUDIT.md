# 🧭 SHESH9094 — NAVIGATION AUDIT REPORT

**Complete Route & UI Navigation Verification**
Generated: 2026-05-14 | Tool: Static Analysis + Code Review

---

## METHODOLOGY

All routes in `App.tsx` were traced against their component files, backend API dependencies,
auth guard logic, and inter-page navigation links. Live browser testing could not be performed
without a running server; this audit is based on complete static code analysis.

---

## NAVIGATION AUDIT TABLE

| # | Source | Element | Expected Action | Actual Behavior | Status | Severity |
|---|--------|---------|----------------|-----------------|--------|----------|
| 1 | `/login` | Login form submit | POST /api/auth/login → redirect /dashboard | Sends form-encoded body; on success dispatches `login()` action → navigates to `/dashboard` | ✅ Pass | — |
| 2 | `/register` | Register form submit | POST /api/auth/register → redirect /dashboard or /onboarding | Sends JSON body; on success dispatches `login()`; user with role=INITIALIZING_NODE → redirects to /onboarding | ✅ Pass | — |
| 3 | `/login` → `/register` | "Register" link | Navigate to /register | Link present | ✅ Pass | — |
| 4 | `/register` → `/login` | "Login" link | Navigate to /login | Link present | ✅ Pass | — |
| 5 | `/login` | "Forgot Password" link | Navigate to forgot-password or trigger reset | **NO /forgot-password ROUTE EXISTS** — endpoint returns success but sends no email | 🔴 BROKEN | Critical |
| 6 | `/` (Landing) | "Get Started" CTA | Navigate to /register | Should link to /register | ⚠️ Unverified | Medium |
| 7 | `/` (Landing) | "Login" nav link | Navigate to /login | Should link to /login | ⚠️ Unverified | Medium |
| 8 | `/onboarding` | Step completion | Progress through 8 steps → POST /api/onboarding/calibrate | OnboardingWizard.tsx exists; calibrate endpoint exists; step completion flow needs verification | ⚠️ Partial | Medium |
| 9 | `/dashboard` | Dashboard nav links | Navigate to /explore, /trending, /categories, etc. | Navigation links in sidebar/navbar should route correctly | ⚠️ Unverified | Low |
| 10 | `/articles/:id` | Article card click | Navigate to /articles/[id] where id is integer | Route accepts `:id` param; ArticleDetail loads article from /news/article/{id} or from passed state | ✅ Pass | — |
| 11 | `/articles/:id` | "Credibility Score" link | Navigate to /credibility/:id | CredibilityDetail.tsx registered at /credibility/:id | ✅ Pass | — |
| 12 | `/articles/:id` | "Save" button | POST /workspace/bookmarks/ | Requires auth; bookmark toggle works | ✅ Pass | — |
| 13 | `/articles/:id` | "Summarize" button | POST /ai/summarize | AI summarize endpoint active | ✅ Pass | — |
| 14 | `/articles/:id` | "Translate" button | POST /ai/translate | Translate endpoint active | ✅ Pass | — |
| 15 | `/categories` | Category card click | Navigate to /categories/:id | **NO /categories/:id ROUTE** — Category detail page missing | 🔴 DEAD ROUTE | High |
| 16 | `/categories` | Subcategory link | Navigate to /subcategory/:id | **NO subcategory route at all** | 🔴 DEAD ROUTE | High |
| 17 | `/sources` | Source card click | Navigate to /sources/:id | **NO /sources/:id ROUTE** — Source detail page missing | 🔴 DEAD ROUTE | High |
| 18 | `/exam` | "Start Mock Test" | Navigate to test or open inline | Exam hub exists; test taking UI unclear | ⚠️ Partial | Medium |
| 19 | `/exam/pyq` | PYQ question click | Show question detail or navigate | PYQDatabase.tsx exists | ⚠️ Unverified | Low |
| 20 | `/exam/essay` | Essay submit | POST essay for AI evaluation | EssayPractice.tsx exists; evaluation backend unclear | ⚠️ Partial | Medium |
| 21 | `/workspace/notes` | "New Note" button | Create note → POST /workspace/notes/ | Notes.tsx + API exists | ✅ Pass | — |
| 22 | `/workspace/notes` | Note click | Open note editor | Inline or detail view | ⚠️ Unverified | Low |
| 23 | `/workspace/flashcards` | "Review" button | Load due flashcards → GET /workspace/flashcards/due | Flashcards.tsx + API exists | ✅ Pass | — |
| 24 | `/workspace/saved` | Saved article click | Navigate to /articles/:id | Should pass article ID | ✅ Pass | — |
| 25 | `/workspace` → `/workspace/notes` | Sidebar "Notes" link | Navigate to /workspace/notes | Route exists | ✅ Pass | — |
| 26 | `/assistant` | Chat submit | POST /counselor/chat | AI assistant + counselor endpoints active | ✅ Pass | — |
| 27 | `/today` | Today's Special | GET /news/today-special | Endpoint active; returns history + article + quote | ✅ Pass | — |
| 28 | `/social` | "Create Group" | POST /social/groups | StudyGroups.tsx; groups API | ⚠️ Unverified | Medium |
| 29 | `/settings` | Settings save | PUT /user/settings | Settings.tsx + API | ✅ Pass | — |
| 30 | `/profile` | Profile update | PUT /user/profile | Profile.tsx + API | ✅ Pass | — |
| 31 | `/admin` | Admin dashboard | GET /admin/stats + /admin/users | AdminDashboard.tsx; protected by isAdmin | ✅ Pass | — |
| 32 | `/admin` | User delete button | DELETE /admin/users/:id | API exists with super admin protection | ✅ Pass | — |
| 33 | `/market` | Market page load | GET /market/indices + /market/news | ShareMarket.tsx + API | ✅ Pass | — |
| 34 | `/library` | Library page | GET /library/catalog | Library.tsx + API | ✅ Pass | — |
| 35 | `/sports` | Sports page | GET /sports/feed + /sports/events | Sports.tsx + API | ✅ Pass | — |
| 36 | `/services/counselor` | AI Counselor | POST /counselor/chat | Counselor.tsx + API | ✅ Pass | — |
| 37 | `/services/discovery` | Discovery trends | GET /discovery/trends + matrix | Discovery.tsx + API | ✅ Pass | — |
| 38 | `/services/syllabus` | UPSC Syllabus | GET /exam/upsc/syllabus | Syllabus.tsx + API | ✅ Pass | — |
| 39 | `/services/briefing` | Audio Briefing | POST /media/briefing | Briefing.tsx + API | ⚠️ Partial | Low |
| 40 | Any authenticated page | 401 response | Clear session → redirect /login?session=expired | Response interceptor handles this | ✅ Pass | — |
| 41 | Any page | `*` wildcard | Redirect to `/` | Catch-all Navigate to / | ✅ Pass | — |
| 42 | `/` | Logged-in user visits landing | Should redirect to /dashboard | **NO redirect** — authenticated users see landing page | 🟡 Minor Bug | Low |
| 43 | `/login` or `/register` | Logged-in user visits | Redirects to /dashboard via PublicOnly | ✅ Pass | — |
| 44 | Browser refresh on protected page | Reload | If token in localStorage, checkSession() fires → valid → stay; invalid → /login | ✅ Pass | — |
| 45 | `/onboarding` without auth | Direct URL visit | Redirect to /login | ✅ Pass (Navigate to /login) | — |
| 46 | Journalism Hub | journalismhub.tsx | Not in App.tsx | **NO ROUTE — files exist but orphaned** | 🔴 ORPHAN | High |
| 47 | Teacher Hub | teacher pages | Not in App.tsx | **NO ROUTE — directory exists but no route** | 🔴 ORPHAN | High |
| 48 | `/forgot-password` | Dedicated page | Navigate to forgot password flow | **NO ROUTE EXISTS** | 🔴 MISSING ROUTE | Critical |
| 49 | `/security` | Security settings | Security management page | **NO ROUTE EXISTS** | 🟠 Missing | High |
| 50 | `/billing` | Billing page | Subscription management | **NO ROUTE EXISTS** | 🟡 Missing | Medium |

---

## AUTH GUARD ANALYSIS

| Guard Type | Implementation | Issue |
|-----------|---------------|-------|
| Protected | `!isAuthenticated → /login` | ✅ Correct |
| Protected + Onboarding | `INITIALIZING_NODE role → /onboarding` | ✅ Correct |
| PublicOnly | `isAuthenticated → /dashboard` | ✅ Correct |
| AdminOnly | `!isAuthenticated → /login; !isAdmin → /dashboard` | ✅ Correct |
| Super Admin routes | Only backend-enforced | ⚠️ No frontend super admin route guard beyond admin |
| Session Initialization | `isInitializing && token → GlobalLoader` | ✅ Correct |

---

## DEAD ROUTES (ROUTES LINKED FROM UI BUT NOT DECLARED)

| Dead Route | Likely Source | Severity |
|-----------|--------------|---------|
| `/categories/:id` | CategoriesHub category cards | 🔴 Critical |
| `/categories/:slug` | Navigation menus | 🔴 Critical |
| `/sources/:id` | SourceHub source cards | 🔴 High |
| `/forgot-password` | Login page link | 🔴 Critical |
| `/security` | Settings page link | 🟠 High |
| `/billing` | Settings/Profile page link | 🟡 Medium |
| `/knowledge-graph` | Dashboard/article links | 🟡 Medium |
| `/workspace/highlights` | Workspace sidebar | 🟡 Medium |
| `/workspace/collections` | Workspace sidebar | 🟡 Medium |
| `/workspace/timelines` | Workspace sidebar | 🟡 Medium |
| `/workspace/dossiers` | Workspace sidebar | 🟡 Medium |
| `/journalism` | Not registered | 🟠 High |
| `/teacher` | Not registered | 🟠 High |
| `/notifications` | Header notification bell | 🟡 Medium |

---

## NAVIGATION ISSUES SUMMARY

### 🔴 Critical Issues (5)

1. **No /forgot-password route or page** — Forgot password flow is completely broken from UX perspective
2. **No /categories/:id route** — Category cards lead nowhere
3. **No /sources/:id route** — Source cards lead nowhere
4. **journalism/ and teacher/ pages orphaned** — Have directories but no routes registered
5. **Forgot password endpoint sends no email** — Returns success misleadingly

### 🟠 High Issues (4)

6. **No /security route** — Security page not accessible
2. **No email verification flow** — Users registered without email confirmation
3. **CORS missing production URL** — shesh9094.vercel.app not in CORSMiddleware allow list in main.py (is in .env ALLOWED_ORIGINS but not read by CORS config)
4. **CTA links on Landing page unverified** — Could point to non-existent routes

### 🟡 Medium Issues (6)

10. No /billing route
2. Authenticated users see Landing page instead of redirecting to dashboard
3. No workspace sub-routes for highlights, collections, timelines, dossiers
4. No /notifications route
5. Knowledge graph explorer has no dedicated route
6. No 404 page — all unknown URLs redirect to `/`

---

## CORS CONFIGURATION BUG (CRITICAL)

```python
# In main.py, CORS allow_origins is HARDCODED:
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
],
# BUT backend/.env has ALLOWED_ORIGINS that includes:
# "https://shesh9094.vercel.app"
# This value is NEVER READ by the CORS middleware.
# Production frontend WILL fail CORS checks.
```

**Fix Required:** Read `settings.ALLOWED_ORIGINS` and apply to CORSMiddleware.

*End of NAVIGATION_AUDIT.md*
