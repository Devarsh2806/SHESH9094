# 📅 SHESH9094 — WEEK-BY-WEEK SPRINT EXECUTION PLAN
## Week 10 → Week 16 → Phase 2 Production
### Exact Tasks, Daily Breakdown, Definition of Done

---

> **You are at Week 10. GTU submission is done.**
> This document tells you exactly what to build each day, in what order, and how to know when it's done.
> Follow this strictly. Do not jump ahead. Do not skip steps.

---

## WEEK 10 — CORE AI SERVICES + PUBLIC PAGES + ONBOARDING

### Monday — AI Services Pipeline

**Morning (9 AM – 1 PM):**
```
Task: Implement HuggingFace API client with retry + caching
File: backend/modules/ai/hf_client.py

class HuggingFaceClient:
    - async def classify_zero_shot(text, labels) → dict
    - async def summarize(text, max_length) → str
    - async def get_embeddings(texts) → list[list[float]]
    - async def detect_sentiment(text) → dict
    - Redis caching: key = f"hf:{model}:{hash(text[:100])}", TTL = 24h
    - Retry: 3 attempts, exponential backoff 1s/2s/4s
    - Fallback: sklearn models if HF API unavailable

✅ Done when: pytest tests/unit/test_hf_client.py passes
```

**Afternoon (2 PM – 6 PM):**
```
Task: Implement credibility scoring engine
File: backend/modules/ai/credibility.py

class CredibilityEngine:
    - compute_source_reputation(source_id) → float (DB lookup)
    - compute_author_transparency(article) → float
    - compute_citation_presence(text) → float (regex URL count)
    - compute_date_freshness(published_at) → float (exp decay)
    - compute_headline_alignment(headline, body) → float (cosine sim)
    - compute_cross_verification(story_cluster_id) → float
    - compute_composite_score(article) → CredibilityScore (dataclass)

✅ Done when: credibility score computed for test articles, correlation > 0.7 with manual checks
```

**Evening (7 PM – 9 PM):**
```
Task: Implement bias classification
File: backend/modules/ai/bias_classifier.py

class BiasClassifier:
    - classify(text) → BiasResult(label, score, confidence)
    - score range: -1.0 (far-left) to +1.0 (far-right)
    - Uses cardiffnlp/twitter-roberta-base-sentiment via HF client

✅ Done when: 5 manual test articles correctly classified
```

---

### Tuesday — Summarization + NER + Deduplication

**Morning:**
```
Task: Summarization pipeline
File: backend/modules/ai/summarizer.py

class ArticleSummarizer:
    - summarize_short(text) → str (~30 words)
    - summarize_medium(text) → str (~100 words)
    - summarize_long(text) → str (~300 words)
    - summarize_upsc_focused(text) → str
    - All results cached in Redis TTL=24h

✅ Done when: 3 news articles summarized at all 4 levels, cached correctly
```

**Afternoon:**
```
Task: NER + Knowledge Graph updates
File: backend/modules/ai/ner_extractor.py

class NERExtractor:
    - extract_entities(text, lang_code) → list[Entity]
    - Entity: {text, label, start, end, normalized_name}
    - Update entity_nodes + entity_edges tables

✅ Done when: NER runs on Hindi and English articles correctly
```

**Evening:**
```
Task: Semantic deduplication
File: backend/modules/ai/deduplicator.py

class StoryDeduplicator:
    - embed_article(text) → list[float] (384-dim MiniLM)
    - find_similar(embedding, threshold=0.85) → story_cluster_id | None
    - assign_to_cluster(article_id, cluster_id)
    - create_new_cluster(article_id) → story_cluster_id

✅ Done when: same news story from 3 different sources grouped in same cluster
```

---

### Wednesday — 10-Stage Pipeline Orchestrator

**All day:**
```
Task: Wire all AI stages into Celery pipeline
File: backend/workers/tasks.py + backend/modules/ai/pipeline.py

@celery.task(bind=True, max_retries=3)
def process_article_pipeline(self, article_id: str):
    Stage 1: extract_text()          → update article.body_text
    Stage 2: detect_language()       → update article.language_code
    Stage 3: extract_entities()      → insert entity_mentions
    Stage 4: classify_category()     → update article.category_l1/l2/l3
    Stage 5: generate_embeddings()   → insert article_embeddings
    Stage 6: score_credibility()     → insert article_scores
    Stage 7: classify_bias()         → update article_scores.bias_score
    Stage 8: generate_summaries()    → insert article_summaries
    Stage 9: index_elasticsearch()   → ES document created
    Stage 10: update_knowledge_graph() → entity graph updated
    → update article.status = 'PROCESSED'

✅ Done when: 
    - 10 articles processed end-to-end
    - All stages logged correctly
    - Failed stage retries without blocking others
    - Redis cache populated after processing
```

---

### Thursday — News Scrapers + Feed API

**Morning:**
```
Task: NewsAPI + RSS scraper implementation
File: backend/modules/news/scraper.py

class NewsAPIScraper:
    - fetch_top_headlines(country, category) → list[RawArticle]
    - fetch_everything(query, from_date) → list[RawArticle]
    - deduplicate_before_store(articles) → list[RawArticle]
    - store_new_articles(articles) → list[article_id]  # triggers pipeline

class RSSFeedScraper:
    - fetch_feed(rss_url) → list[RawArticle]
    - parse_rss_item(item) → RawArticle
    - All 150+ sources configured in sources table

✅ Done when: 50+ articles fetched and processing pipeline triggered
```

**Afternoon:**
```
Task: Feed API endpoint
File: backend/modules/news/router.py

GET /api/v1/news/feed
    Query params: page, limit, category, country, language, credibility_min
    Response: PaginatedArticles
    Cache: Redis 60s TTL

GET /api/v1/news/trending/local?country=IN
GET /api/v1/news/trending/global
GET /api/v1/news/article/{article_id}
GET /api/v1/news/article/{article_id}/related

✅ Done when: feed returns 20 articles with credibility scores in < 300ms
```

---

### Friday — Frontend Landing + Auth Pages

**All day:**
```
Task: Build public-facing frontend pages
Files: frontend/src/features/public/

Pages to complete:
1. Landing page (/) with device-detected download CTA
2. Login page (/login) - email/pass + Google + GitHub OAuth buttons
3. Register page (/register) - 3-step form
4. Forgot password (/forgot-password) - 3-step OTP flow
5. Email verification pending (/verify-email)
6. Error pages (404, 500, offline)

Components needed:
- AuthCard (glassmorphism card container)
- OAuthButton (Google/GitHub with correct brand colors)
- PasswordInput (show/hide toggle + strength meter)
- EmailInput (with real-time availability check)

✅ Done when:
    - User can register, receive email, verify account
    - User can login with email+password
    - Google OAuth login works
    - Wrong password shows correct error
    - Lighthouse score > 90 on /login
```

---

### Saturday — Onboarding Flow

```
Task: 8-step onboarding wizard
File: frontend/src/features/onboarding/

Step 1: RoleSelection.tsx        - 7 animated role cards
Step 2: GoalsSelection.tsx       - multi-select goals (role-adaptive)
Step 3: CountrySelection.tsx     - searchable 195-country list with flags
Step 4: LanguageSelection.tsx    - 100+ languages with native names
Step 5: AgeInput.tsx             - slider + number input
Step 6: InterestMap.tsx          - 50+ category grid, multi-select
Step 7: ThemeSelection.tsx       - 8 theme previews with live preview
Step 8: WorkspaceScaffold.tsx    - animated setup sequence

State: Redux slice for onboarding progress
API: POST /api/v1/users/onboarding/complete

✅ Done when: 
    - New user completes all 8 steps
    - Selections saved to database
    - Feed is personalized on first login after onboarding
    - Incomplete onboarding resumes from correct step on re-login
```

---

### Sunday — Week 10 Testing + Integration

```
Tasks:
1. Run all unit tests: pytest backend/tests/ -v
2. Run frontend tests: npm run test
3. Manual test: full flow register → verify → onboard → see personalized feed
4. Fix any bugs found
5. Commit and push: git commit -m "feat(week10): AI pipeline + auth + onboarding complete"
6. Deploy to VPS: git push main → GitHub Actions deploys

✅ Week 10 Done when:
    - All tests passing
    - End-to-end flow working
    - 50+ articles in database with credibility scores
    - User can reach personalized home feed after onboarding
```

---

## WEEK 11 — HOME DASHBOARD + ARTICLE DETAIL + WORKSPACE

### Monday–Tuesday: Home Dashboard
```
Component: frontend/src/features/home/Dashboard.tsx

Sections (build in order):
1. Greeting header (time-aware: Good morning/afternoon/evening)
2. Breaking news WebSocket strip
3. Smart Summary AI digest (3-min / 10-min / exam mode)
4. Trending tabs (Global / National / Local / My Topics)
5. Article feed (InfiniteScroll + skeleton loading)
6. Right sidebar: trends + watchlist preview + workspace recent

ArticleCard component:
    - Source logo + name + relative timestamp
    - Headline (max 2 lines, ellipsis)
    - Hero image (lazy load, WebP)
    - Category tag + journalism type badge
    - Credibility score badge (color-coded)
    - Quick actions: [Summarize] [Save] [Share]

✅ Done when: Feed loads in < 500ms, infinite scroll works, WebSocket breaking news updates
```

### Wednesday–Thursday: Article Detail Page
```
File: frontend/src/features/article/ArticleDetail.tsx

Sections (progressive loading):
    Phase 1 (0ms): Skeleton renders
    Phase 2 (< 200ms): Title + hero image + metadata
    Phase 3 (< 400ms): Article body text
    Phase 4 (parallel with 3): Credibility panel from API
    Phase 5 (parallel with 3): AI summary (Redis cache → instant, or 1.5s HF call)
    Phase 6 (< 600ms): Related articles
    Phase 7 (< 800ms): Story timeline

Required components:
    - CredibilityPanel (6-dimension bars with LIME explanation)
    - BiasSpectrumMeter (visual slider)
    - FactCheckStatus (verified/disputed badge)
    - FloatingActionToolbar (Summarize/Explain/Translate/Listen/Save/Share)
    - TextSelectionPopup (highlight/note/define/flashcard)
    - AudioPlayer (floating bottom bar)
    - StoryTimeline (horizontal scroll)

✅ Done when: Article page renders in < 800ms, all AI panels load correctly
```

### Friday–Saturday: Notes + Workspace
```
Files:
    frontend/src/features/workspace/
    frontend/src/features/notes/

Note Editor (TipTap 2.x):
    - All toolbar formatting (B/I/U/S/Code/H1-H6/Quote/Bullet/Table/Divider)
    - Slash command menu (type /)
    - Auto-save: debounced 500ms → "Saving..." → "Saved ✓ [time]"
    - Version history: sidebar showing last 50 saves
    - Split-pane: article left + editor right
    - AI panel: ask/summarize/continue/flashcard

Workspace root:
    - Folder tree sidebar (drag-drop reorderable)
    - Document list for selected folder
    - Role-appropriate folders pre-created from onboarding

APIs needed:
    POST /api/v1/notes/                (create)
    PATCH /api/v1/notes/{id}           (auto-save)
    GET /api/v1/notes/{id}/versions    (version history)
    POST /api/v1/notes/{id}/restore    (restore version)
    GET /api/v1/workspace/folders      (folder tree)

✅ Done when: Create note, type content, auto-saves in 500ms, version visible in sidebar
```

---

## WEEK 12 — TRENDING + CATEGORIES + SEARCH + PROFILE

### Monday: Local + Global Trending Pages
```
GET /api/v1/news/trending/local?country=IN
    - Top 10 trending topics with velocity
    - Articles sorted by trending score
    - Regional breakdown (state-level for India)

GET /api/v1/news/trending/global
    - Worldwide aggregation from 500+ sources
    - Regional breakdown by continent
    - Journalism type badges on all cards

Frontend:
    - TrendingTopicStrip (horizontal scroll, live velocity counter)
    - JournalismTypeBadge component (10 types with correct icons)
    - RegionalBreakdown section

✅ Done when: Local page shows correct country, global shows worldwide mix
```

### Tuesday: Categories + Explore
```
Categories hub: /categories
    - Grid of all L1 categories (10) with icons
    - Click → Category detail page
    - Category detail: subcategories + filtered article feed

Explore page: /explore
    - Discover new topics based on reading history
    - "For you" recommendations
    - "New sources" suggestions
    - Topic clusters visualization

✅ Done when: All 10 categories navigate correctly with filtered feeds
```

### Wednesday: Global Search
```
GET /api/v1/search/global?q=query&type=articles,notes,sources

Search overlay (Ctrl+K / Cmd+K):
    - Full-screen semi-transparent
    - Results as you type (debounced 300ms)
    - Result types: Articles / Topics / Sources / Notes
    - Recent searches + trending searches shown before typing
    - Advanced filters: date / source / language / credibility min

Backend: Elasticsearch multi-index query
    - Full-text: articles index (analyzed text fields)
    - Semantic: dense_vector kNN for "more like this"
    - Notes: user's personal notes index (private)

✅ Done when: Search returns relevant results in < 400ms, fuzzy matching works
```

### Thursday–Friday: Profile + Settings
```
Profile page (/profile/[username]):
    - GitHub-style activity graph (365-day grid)
    - Reading statistics (articles, time, categories)
    - Achievements + badges
    - Public reading lists
    - Bind additional emails

Settings page (/settings):
    - 10 categories in left sidebar
    - Country: 195-country searchable dropdown
    - Language: 100+ language picker
    - 24-theme picker with live preview
    - All notification toggles
    - Danger zone (delete/deactivate/export)

APIs:
    GET/PATCH /api/v1/users/me/profile
    GET/PATCH /api/v1/users/me/preferences
    GET/PATCH /api/v1/users/me/settings
    GET /api/v1/users/{username}/public-profile

✅ Done when: Settings changes persist across browser refresh and on second device
```

---

## WEEK 13 — AI ASSISTANT + EXAM HUB + ADMIN PANEL

### Monday–Tuesday: AI Assistant Page
```
Route: /ai-assistant
Full-page chat interface:

AIAssistant component:
    - Chat input (text + voice option)
    - Message history with markdown rendering
    - Source citations on AI responses
    - Context-aware: AI knows user's reading history + current article
    - Suggested prompts for each user role
    - Session history in sidebar

Backend:
    POST /api/v1/ai/chat
        body: { message, context_article_id?, session_id? }
        response: streaming SSE

AI context injection:
    - Last 5 articles user read (titles + summaries)
    - User's exam focus topics (for students)
    - Current market watchlist (for market watchers)

✅ Done when: User can have multi-turn conversation, AI responds in < 3s
```

### Wednesday–Thursday: Exam Hub
```
Route: /exam

UPSC Exam Hub sections:
1. Syllabus tracker (387 topics, check coverage from reading history)
2. Today's UPSC-relevant articles (auto-tagged from pipeline)
3. Daily MCQ quiz (10 questions from recent news)
4. Study streak tracker (calendar heatmap)
5. Flash card deck (auto-generated + manual)
6. Topic-wise gap analysis ("You haven't read about Climate in 7 days")
7. Mock test mode (30 questions, timed)

APIs:
    GET /api/v1/exam/upsc-articles        (today's relevant articles)
    GET /api/v1/exam/daily-quiz           (10 MCQs)
    POST /api/v1/exam/quiz-attempt        (submit answers)
    GET /api/v1/exam/topic-coverage       (syllabus progress)
    GET /api/v1/exam/flashcards           (user's deck)
    POST /api/v1/exam/flashcards          (add flashcard)

✅ Done when: Student role sees UPSC-tagged articles, daily quiz generates 10 questions
```

### Friday–Saturday: Admin Panel
```
Route: /admin (devmontu.43@gmail.com ONLY)

Admin sections:
1. Dashboard: real-time metrics (users online, requests/s, error rate, revenue)
2. Users: paginated list, search, filter, user detail, actions
3. Content: articles list, manual credibility override, source blacklist
4. Feature flags: toggle any feature on/off globally
5. Announcements: push banner to all/targeted users
6. Analytics: DAU/MAU, retention cohorts, feature usage
7. System: server health, queue depth, cache stats

Middleware (STRICT):
    AdminAuthMiddleware:
        if request.path.startswith('/admin') AND user.email != 'devmontu.43@gmail.com':
            raise HTTPException(403, "Forbidden")

✅ Done when:
    - Admin dashboard shows live metrics
    - Any other email blocked before route handler runs
    - Feature flag toggle works in < 30 seconds
    - User suspend/unsuspend functional
```

---

## WEEK 14 — SHARE MARKET + SPORTS + LIBRARY

### Monday–Tuesday: Share Market Hub
```
Route: /markets

Market data pipeline (Celery, runs every 60s during market hours):
    fetch_market_data_task():
        - yfinance: NIFTY, SENSEX, BANK NIFTY, top 50 stocks
        - CoinGecko: BTC, ETH, BNB prices
        - ExchangeRate-API: USD/INR, EUR/INR
        → Cache all in Redis TTL=60s

Market Hub frontend:
    - Live index cards (WebSocket price updates)
    - Sector heatmap (color-coded treemap)
    - Top gainers / losers
    - Market status (Open/Closed + countdown)
    - Stock search → Stock detail page
    - TradingView Lightweight Charts integration

Stock detail:
    - Live price + chart (1D/1W/1M/1Y/All)
    - AI sentiment score from news articles
    - Related news feed with credibility scores
    - Add to watchlist

✅ Done when: NIFTY and SENSEX live prices update every 60 seconds
```

### Wednesday: Sports Hub
```
Route: /sports

Sports data sources:
    - TheSportsDB: leagues, teams, schedules
    - CricAPI: cricket live scores
    - football-data.org: EPL/La Liga/CL scores

Sports Hub:
    - Live score ticker (horizontal scroll)
    - Sport category grid (30+ sports)
    - Per-sport page with: live scores + news + standings

Cricket page (priority):
    - Live scorecard (ball-by-ball)
    - Match timeline
    - Player stats

✅ Done when: Cricket live score updates, football standings load correctly
```

### Thursday: Free Library
```
Route: /library

Data pipeline:
    - Seed 1,000 books from Project Gutenberg API
    - Seed NCERT books (official govt URLs)
    - Seed PRS reports, Economic Survey, Union Budget PDFs
    - Store in PostgreSQL (books table) + Cloudflare R2 (files)

Library frontend:
    - Search bar (full-text across 10,000+ titles)
    - Category browser (Fiction/Non-Fiction/UPSC/Science/etc.)
    - Book detail page (cover + summary + download)
    - In-browser PDF reader (PDF.js)
    - Reading progress tracker

✅ Done when: 1,000+ books searchable, PDF reader opens in-browser
```

### Friday: History + Today's Special
```
Route: /history

History sections:
    - Reading history (every article opened, with time + % read)
    - Search history
    - Notes history
    - Audio history
    - All with: search, filter, bulk delete, export CSV

Today's Special:
    - Curated long-read or deep-dive article picked daily
    - AI-generated "Why this matters today" context
    - "On this day in history" section

✅ Done when: History page shows last 100 read articles correctly
```

---

## WEEK 15 — PWA + PERFORMANCE + SECURITY HARDENING

### Monday: PWA Setup
```
Files:
    frontend/public/manifest.json
    frontend/src/service-worker.ts (Workbox)

manifest.json:
    - name: SHESH9094
    - icons: 192x192, 512x512 PNG
    - start_url: /
    - display: standalone
    - theme_color: #0A0F1E (Intelligence Blue)
    - background_color: #0A0F1E
    - shortcuts: Home, Trending, AI Assistant, Workspace

Service Worker (Workbox):
    - Cache shell: index.html + main JS/CSS bundles
    - Cache strategy: NetworkFirst for API, CacheFirst for assets
    - Pre-cache: 100 most recent articles
    - Background sync: queued note saves when offline
    - Push notification handler

✅ Done when:
    - Lighthouse PWA score: 100
    - Install prompt appears on Chrome/Edge
    - Offline mode shows cached articles
    - Note editing works offline + syncs on reconnect
```

### Tuesday: Performance Optimization
```
Frontend:
    - Code split all routes: React.lazy() + Suspense
    - Image optimization: WebP conversion + responsive srcset
    - Bundle analysis: npm run build -- --analyze
    - Target: gzipped bundle < 800KB
    - Lighthouse performance: > 95

Backend:
    - Add database indexes for all high-frequency queries
    - EXPLAIN ANALYZE on the 10 most-hit queries
    - Redis cache hit rate: target > 90%
    - Enable PostgreSQL query plan caching (pg_stat_statements)
    - Uvicorn workers: 4 (match CPU cores)

✅ Done when: Lighthouse 95+, API P95 < 400ms under 100 concurrent users
```

### Wednesday: Security Audit
```
Run OWASP ZAP scan:
    docker run -t owasp/zap2docker-stable zap-baseline.py -t http://localhost:8000

Run Bandit (Python security):
    bandit -r backend/app/ -ll

Run npm audit:
    npm audit --audit-level=high

Run truffleHog (secret scan):
    trufflehog git file://. --only-verified

Fix all HIGH and CRITICAL findings.
✅ Done when: Zero HIGH/CRITICAL findings in any scanner
```

### Thursday–Friday: Cross-Platform Testing + Load Test
```
Cross-platform testing matrix:
    [ ] Chrome (Windows) — register, full onboarding, read article
    [ ] Firefox (Windows) — same flow
    [ ] Safari (macOS) — same flow
    [ ] Edge (Windows) — same flow
    [ ] Android (physical device) — install as PWA, full flow
    [ ] iOS (physical device) — add to home screen, verify works

Load test (Locust):
    Target: 200 concurrent users, 5 minutes
    Scenarios: 60% feed browsing, 25% article reading, 15% AI features

    locust -f backend/tests/load/locustfile.py --headless \
        -u 200 -r 20 --run-time 5m \
        --host http://localhost:8000

✅ Done when: P95 < 500ms at 200 concurrent users, error rate < 0.1%
```

---

## WEEK 16 — GTU SUBMISSION PREP (DONE — Now in Phase 2)

---

## PHASE 2 — PRODUCTION LAUNCH (Post April 25, 2026)

### Phase 2.1 (May 2026): Go Live
```
Week 17:
    [ ] Register shesh9094.com domain (Namecheap/GoDaddy ~$10/year)
    [ ] Connect domain to Cloudflare
    [ ] Provision Hetzner CX21 VPS (~€4.51/month)
    [ ] Run full production deployment
    [ ] Verify all 65 screens work on live domain
    [ ] Admin panel: verify only devmontu.43@gmail.com can access
    [ ] Enable Sentry, UptimeRobot monitoring

Week 18–19:
    [ ] Local + Global trending pages (live data)
    [ ] Article smart detail page (full metadata)
    [ ] Journalism type classification live
    [ ] Performance: Lighthouse 95+ on production

Week 20:
    [ ] GitHub-level profile page live
    [ ] Advanced settings page (24-theme picker live)
    [ ] Multi-email account binding
    [ ] GDPR data export functional
```

### Phase 2.2 (June 2026): Markets + Sports
```
Week 21–23:
    [ ] Share market hub live (NIFTY, SENSEX, top 50 stocks)
    [ ] TradingView charts integrated
    [ ] AI sentiment on stocks live
    [ ] Watchlist persistent per user

Week 23–25:
    [ ] Sports hub live (cricket + football priority)
    [ ] Live score WebSocket for IPL/EPL
    [ ] E-sports section
```

### Phase 2.4 (Sep–Oct 2026): Monetization
```
Week 33–35:
    [ ] Razorpay live (activate after KYC complete)
    [ ] Stripe live (activate after business verification)
    [ ] 4 pricing plans functional (Free/Student/Professional/Institution)
    [ ] Subscription webhooks verified
    [ ] Invoices auto-generated in GST format for Indian users

Week 36:
    [ ] Referral system live
    [ ] Social sharing cards (og:image generated server-side)
    [ ] Profile share functionality
```

---

## DAILY ROUTINE (While Building)

```
9:00 AM   Pull latest from main branch: git pull origin main
9:15 AM   Review yesterday's code, fix any overnight issues
9:30 AM   Start today's first task (see above)
1:00 PM   Lunch + break
2:00 PM   Continue second task
6:00 PM   Write/run tests for today's work
7:00 PM   Commit: git commit -m "feat(weekN): [what was done]"
7:30 PM   Push: git push origin main
7:45 PM   Verify CI/CD passes on GitHub Actions
8:00 PM   Update personal progress log (Notion or notes)
8:30 PM   Free time
```

---

## DEFINITION OF DONE (For Every Feature)

A feature is NOT done until ALL of these are true:
```
[ ] Code written and working locally
[ ] Unit tests written and passing
[ ] Manual test of the full user flow completed
[ ] Lighthouse score still > 90 (run after every major feature)
[ ] No console errors in browser
[ ] API endpoint returns correct data with correct status codes
[ ] Error states handled (404, 500, empty state, loading state)
[ ] Mobile view verified (375px viewport in browser devtools)
[ ] Committed to Git with descriptive commit message
[ ] CI/CD passes (GitHub Actions green)
[ ] Deployed to production (if Phase 2) or verified in dev
```

---

## GIT BRANCHING STRATEGY

```
main           → production-ready code only (auto-deploys to server)
develop        → integration branch
feature/[name] → individual features

Workflow:
git checkout develop
git checkout -b feature/credibility-engine
[... write code, commit often ...]
git push origin feature/credibility-engine
[... create PR to develop, merge when tests pass ...]
git checkout main
git merge develop
git push main
[... auto-deploy triggers ...]
```

---

*Sprint Execution Plan — SHESH9094*
*Week 10 → Phase 2 Production*
*Last updated: April 25, 2026*
*Follow this. Build fast. Launch.*
