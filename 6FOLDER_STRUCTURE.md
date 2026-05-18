# 📁 SHESH9094 — COMPLETE PRODUCTION FOLDER STRUCTURE
## Final Architecture | Every File & Directory Documented

---

```
SHESH9094/
│
├── 📄 README.md
├── 📄 ROADMAP.md
├── 📄 FEATURES.md
├── 📄 CHANGELOG.md
├── 📄 PROJECT_EXPLANATION.md
├── 📄 RESEARCH_PAPER.md
├── 📄 THESIS_OUTLINE.md
├── 📄 STARTUP_DOCUMENT.md
├── 📄 FOLDER_STRUCTURE.md
├── 📄 FREE_APIS_REFERENCE.md
├── 📄 PRESENTATION_PROMPT.md
├── 📄 docker-compose.yml
├── 📄 docker-compose.prod.yml
├── 📄 .gitignore
├── 📄 .env.example
└── 📄 Makefile
│
├── 📂 .github/
│   ├── workflows/
│   │   ├── ci.yml                    # Lint + Test on every PR
│   │   ├── deploy-staging.yml        # Deploy to staging on push to develop
│   │   ├── deploy-production.yml     # Deploy to production on push to main
│   │   └── security-scan.yml         # OWASP ZAP + dependency audit
│   └── PULL_REQUEST_TEMPLATE.md
│
├── 📂 backend/
│   ├── 📄 Dockerfile
│   ├── 📄 Dockerfile.prod
│   ├── 📄 requirements.txt
│   ├── 📄 requirements-dev.txt
│   ├── 📄 .env.example
│   ├── 📄 alembic.ini
│   │
│   ├── app/
│   │   ├── 📄 main.py                # FastAPI app, lifespan, router registration
│   │   │
│   │   ├── core/
│   │   │   ├── 📄 config.py          # Pydantic Settings (all env vars)
│   │   │   ├── 📄 database.py        # AsyncPG connection pool, session factory
│   │   │   ├── 📄 redis_client.py    # Upstash Redis connection
│   │   │   ├── 📄 elastic_client.py  # Elasticsearch 8 client
│   │   │   ├── 📄 security.py        # JWT RS256, bcrypt, OAuth helpers
│   │   │   ├── 📄 dependencies.py    # FastAPI dependencies (get_db, get_current_user)
│   │   │   ├── 📄 exceptions.py      # Custom exception classes
│   │   │   ├── 📄 logger.py          # Structured JSON logging
│   │   │   └── 📄 constants.py       # App-wide constants
│   │   │
│   │   ├── models/                   # SQLAlchemy ORM Models (50+ tables)
│   │   │   ├── 📄 user.py            # users, user_profiles, user_preferences, user_sessions
│   │   │   ├── 📄 article.py         # articles, article_sources, article_categories, article_embeddings
│   │   │   ├── 📄 source.py          # sources, source_credibility, source_ownership
│   │   │   ├── 📄 credibility.py     # credibility_scores, credibility_components, bias_scores
│   │   │   ├── 📄 workspace.py       # workspaces, folders, notes, note_blocks
│   │   │   ├── 📄 annotation.py      # bookmarks, highlights, annotations, collections
│   │   │   ├── 📄 flashcard.py       # flashcards, flashcard_reviews, spaced_repetition_schedule
│   │   │   ├── 📄 exam.py            # exam_types, syllabi, topics, practice_questions, mock_tests
│   │   │   ├── 📄 social.py          # study_groups, group_members, forum_threads, comments
│   │   │   ├── 📄 gamification.py    # streaks, achievements, leaderboard_entries
│   │   │   ├── 📄 analytics.py       # reading_events, session_logs, feature_usage
│   │   │   ├── 📄 notification.py    # notifications, notification_settings
│   │   │   ├── 📄 blockchain.py      # blockchain_verifications, ipfs_records
│   │   │   └── 📄 __init__.py
│   │   │
│   │   ├── schemas/                  # Pydantic v2 Schemas
│   │   │   ├── 📄 user_schema.py
│   │   │   ├── 📄 article_schema.py
│   │   │   ├── 📄 credibility_schema.py
│   │   │   ├── 📄 workspace_schema.py
│   │   │   ├── 📄 exam_schema.py
│   │   │   ├── 📄 social_schema.py
│   │   │   ├── 📄 ai_schema.py
│   │   │   └── 📄 common_schema.py   # Pagination, Response wrappers
│   │   │
│   │   ├── api/                      # Route Handlers (200+ endpoints)
│   │   │   ├── 📄 __init__.py        # APIRouter registration
│   │   │   ├── auth/
│   │   │   │   ├── 📄 routes.py      # /auth/* — login, register, refresh, logout
│   │   │   │   ├── 📄 oauth.py       # Google, GitHub OAuth PKCE
│   │   │   │   ├── 📄 mfa.py         # TOTP 2FA, WebAuthn passkeys
│   │   │   │   └── 📄 onboarding.py  # /onboarding/* — 8-step wizard
│   │   │   ├── news/
│   │   │   │   ├── 📄 routes.py      # /news/* — CRUD, feed, trending
│   │   │   │   ├── 📄 search.py      # /search/* — semantic + keyword search
│   │   │   │   ├── 📄 categories.py  # /categories/* — taxonomy endpoints
│   │   │   │   └── 📄 sources.py     # /sources/* — source intelligence
│   │   │   ├── ai/
│   │   │   │   ├── 📄 summarize.py   # /ai/summarize — 5-level summarization
│   │   │   │   ├── 📄 translate.py   # /ai/translate — 15+ languages
│   │   │   │   ├── 📄 credibility.py # /ai/credibility — score + explanation
│   │   │   │   ├── 📄 bias.py        # /ai/bias — detection + neutral rewrite
│   │   │   │   ├── 📄 explain.py     # /ai/explain — 5-level explanation
│   │   │   │   ├── 📄 flashcard.py   # /ai/flashcard — MCQ generation
│   │   │   │   ├── 📄 assistant.py   # /ai/assistant — conversational AI
│   │   │   │   └── 📄 digest.py      # /ai/digest — daily personalized digest
│   │   │   ├── workspace/
│   │   │   │   ├── 📄 notes.py       # /workspace/notes — CRUD
│   │   │   │   ├── 📄 bookmarks.py   # /workspace/bookmarks
│   │   │   │   ├── 📄 highlights.py  # /workspace/highlights
│   │   │   │   ├── 📄 collections.py # /workspace/collections
│   │   │   │   ├── 📄 flashcards.py  # /workspace/flashcards + spaced rep
│   │   │   │   ├── 📄 timelines.py   # /workspace/timelines
│   │   │   │   ├── 📄 dossiers.py    # /workspace/dossiers
│   │   │   │   └── 📄 export.py      # /workspace/export — PDF, DOCX, MD
│   │   │   ├── exam/
│   │   │   │   ├── 📄 upsc.py        # /exam/upsc — syllabus mapper, PYQs
│   │   │   │   ├── 📄 mock_test.py   # /exam/mock-test — generator + grader
│   │   │   │   ├── 📄 magazine.py    # /exam/magazine — monthly PDF
│   │   │   │   └── 📄 analytics.py   # /exam/analytics — readiness score
│   │   │   ├── social/
│   │   │   │   ├── 📄 groups.py      # /social/groups — study groups
│   │   │   │   ├── 📄 forum.py       # /social/forum — threads + replies
│   │   │   │   ├── 📄 gamification.py# /social/gamification — streaks, badges
│   │   │   │   └── 📄 collab.py      # /social/collab — WebSocket handlers
│   │   │   ├── teacher/
│   │   │   │   ├── 📄 classroom.py   # /teacher/classroom
│   │   │   │   ├── 📄 assignments.py # /teacher/assignments
│   │   │   │   └── 📄 analytics.py   # /teacher/analytics — student progress
│   │   │   └── analytics/
│   │   │       ├── 📄 user.py        # /analytics/user — reading stats
│   │   │       └── 📄 platform.py    # /analytics/platform — admin stats
│   │   │
│   │   ├── services/                 # Business Logic Layer
│   │   │   ├── ai/
│   │   │   │   ├── 📄 huggingface_client.py  # HuggingFace Inference API wrapper
│   │   │   │   ├── 📄 summarizer.py          # facebook/bart-large-cnn
│   │   │   │   ├── 📄 translator.py          # Helsinki-NLP/opus-mt-*
│   │   │   │   ├── 📄 classifier.py          # facebook/bart-large-mnli
│   │   │   │   ├── 📄 sentiment.py           # cardiffnlp/twitter-roberta
│   │   │   │   ├── 📄 bias_detector.py       # d4data/bias-detection-model
│   │   │   │   ├── 📄 embedder.py            # sentence-transformers/MiniLM
│   │   │   │   ├── 📄 ner_extractor.py       # spaCy en_core_web_sm
│   │   │   │   ├── 📄 tts_service.py         # facebook/mms-tts
│   │   │   │   └── 📄 qa_service.py          # deepset/roberta-base-squad2
│   │   │   ├── news/
│   │   │   │   ├── 📄 news_scraper.py        # NewsAPI + RSS + custom scrapers
│   │   │   │   ├── 📄 rss_scraper.py         # 50+ Indian regional RSS feeds
│   │   │   │   ├── 📄 deduplicator.py        # Semantic dedup (cosine sim >0.85)
│   │   │   │   ├── 📄 categorizer.py         # Zero-shot classification pipeline
│   │   │   │   └── 📄 trending.py            # Redis sorted sets + velocity scoring
│   │   │   ├── credibility/
│   │   │   │   ├── 📄 scorer.py              # Multi-dimensional credibility engine
│   │   │   │   ├── 📄 source_reputation.py   # Source reputation database manager
│   │   │   │   ├── 📄 fact_checker.py        # Claim extraction + verification
│   │   │   │   └── 📄 explainer.py           # LIME/SHAP explanation generator
│   │   │   ├── workspace/
│   │   │   │   ├── 📄 note_service.py
│   │   │   │   ├── 📄 flashcard_gen.py       # SM-2 + MCQ generation
│   │   │   │   ├── 📄 spaced_rep.py          # SM-2 algorithm
│   │   │   │   └── 📄 export_service.py      # PDF/DOCX/MD export (reportlab, python-docx)
│   │   │   ├── exam/
│   │   │   │   ├── 📄 upsc_mapper.py         # News → UPSC syllabus mapping
│   │   │   │   ├── 📄 mock_test_gen.py       # Adaptive test generator
│   │   │   │   ├── 📄 relevance_scorer.py    # Exam relevance prediction
│   │   │   │   └── 📄 magazine_gen.py        # Monthly PDF generator (reportlab)
│   │   │   ├── recommendation/
│   │   │   │   ├── 📄 recommender.py         # Hybrid CF + content + diversity
│   │   │   │   ├── 📄 diversity_injector.py  # HHI anti-echo-chamber
│   │   │   │   └── 📄 federated_client.py    # Federated learning aggregation
│   │   │   ├── search/
│   │   │   │   ├── 📄 elastic_search.py      # Elasticsearch kNN + BM25
│   │   │   │   └── 📄 query_processor.py     # NLP query expansion
│   │   │   ├── 📄 notification_service.py    # Firebase FCM push notifications
│   │   │   ├── 📄 email_service.py           # SendGrid email (free 100/day)
│   │   │   ├── 📄 blockchain_service.py      # IPFS via web3.storage (free 5GB)
│   │   │   ├── 📄 wellness_service.py        # Burnout detection, break reminders
│   │   │   └── 📄 ocr_service.py             # Google Cloud Vision (free 1K/mo)
│   │   │
│   │   └── workers/                  # Celery Background Workers
│   │       ├── 📄 celery_app.py      # Celery configuration
│   │       ├── 📄 news_worker.py     # News scraping every 5 minutes
│   │       ├── 📄 ai_worker.py       # AI processing queue (summarize, classify)
│   │       ├── 📄 digest_worker.py   # Daily digest generation at midnight
│   │       ├── 📄 notification_worker.py # Push notification dispatcher
│   │       └── 📄 cache_worker.py    # Cache warming, cleanup
│   │
│   ├── migrations/
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   │       ├── 001_initial_users.py
│   │       ├── 002_articles_and_sources.py
│   │       ├── 003_workspace_tables.py
│   │       ├── 004_exam_tables.py
│   │       ├── 005_social_tables.py
│   │       ├── 006_analytics_tables.py
│   │       └── 007_blockchain_and_notifications.py
│   │
│   ├── scripts/
│   │   ├── 📄 seed_data.py           # 10K users, 50K articles mock data
│   │   ├── 📄 seed_sources.py        # 200+ news sources with credibility scores
│   │   ├── 📄 seed_upsc_syllabus.py  # UPSC syllabus topics seeder
│   │   └── 📄 optimize_queries.sql   # EXPLAIN ANALYZE + index creation
│   │
│   └── tests/
│       ├── 📄 conftest.py
│       ├── 📄 test_auth.py
│       ├── 📄 test_news.py
│       ├── 📄 test_ai_services.py
│       ├── 📄 test_workspace.py
│       ├── 📄 test_exam.py
│       ├── 📄 test_credibility.py
│       ├── 📄 test_search.py
│       └── load/
│           └── 📄 locustfile.py      # 200 concurrent user load test
│
├── 📂 frontend/
│   ├── 📄 package.json
│   ├── 📄 vite.config.ts
│   ├── 📄 tailwind.config.js
│   ├── 📄 tsconfig.json
│   ├── 📄 tsconfig.node.json
│   ├── 📄 .eslintrc.cjs
│   ├── 📄 .prettierrc
│   ├── 📄 index.html
│   │
│   ├── public/
│   │   ├── 📄 manifest.json          # PWA manifest (all 7 platforms)
│   │   ├── 📄 sw.js                  # Service Worker (Workbox)
│   │   ├── 📄 robots.txt
│   │   ├── 📄 sitemap.xml
│   │   └── icons/                    # 72, 96, 128, 144, 152, 192, 384, 512px icons
│   │
│   └── src/
│       ├── 📄 main.tsx               # React app entry point
│       ├── 📄 App.tsx                # Root component, router
│       │
│       ├── components/
│       │   ├── ui/                   # Atomic Components
│       │   │   ├── 📄 Button.tsx     # Primary, secondary, ghost, danger variants
│       │   │   ├── 📄 Input.tsx      # With icon, validation, password toggle
│       │   │   ├── 📄 Badge.tsx      # Category, credibility, status badges
│       │   │   ├── 📄 Avatar.tsx     # With fallback, size variants
│       │   │   ├── 📄 Modal.tsx      # Backdrop blur, slide-in, multiple sizes
│       │   │   ├── 📄 Toast.tsx      # Slide-in notifications
│       │   │   ├── 📄 Tooltip.tsx    # Hover tooltips
│       │   │   ├── 📄 Dropdown.tsx   # Accessible dropdown menu
│       │   │   ├── 📄 Skeleton.tsx   # Shimmer loading placeholders
│       │   │   ├── 📄 Progress.tsx   # Progress bar, circular progress
│       │   │   ├── 📄 Switch.tsx     # Toggle switch
│       │   │   ├── 📄 Select.tsx     # Custom styled select
│       │   │   ├── 📄 Tabs.tsx       # Tab navigation component
│       │   │   └── 📄 Spinner.tsx    # Loading spinners
│       │   │
│       │   ├── premium/              # Advanced Components
│       │   │   ├── 📄 GlassCard.tsx          # Glassmorphism card
│       │   │   ├── 📄 NeuCard.tsx            # Neumorphism card
│       │   │   ├── 📄 AnimatedButton.tsx     # Spring physics button
│       │   │   ├── 📄 FloatingToolbar.tsx    # Article action toolbar
│       │   │   ├── 📄 CommandPalette.tsx     # Cmd+K command palette
│       │   │   ├── 📄 DarkModeToggle.tsx     # Animated sun/moon
│       │   │   └── 📄 InfiniteScrollFeed.tsx # Virtualized article feed
│       │   │
│       │   ├── layout/               # Layout Components
│       │   │   ├── 📄 AppLayout.tsx          # Main app shell
│       │   │   ├── 📄 Sidebar.tsx            # Collapsible left sidebar
│       │   │   ├── 📄 TopNav.tsx             # Main navigation bar
│       │   │   ├── 📄 BottomNav.tsx          # Mobile bottom navigation
│       │   │   ├── 📄 PublicLayout.tsx       # Landing page layout
│       │   │   └── 📄 WorkspaceLayout.tsx    # Workspace 3-panel layout
│       │   │
│       │   └── features/             # Feature-Specific Components
│       │       ├── 📄 ArticleCard.tsx         # News card with credibility badge
│       │       ├── 📄 CredibilityBadge.tsx    # 0-100 color-coded badge
│       │       ├── 📄 BiasIndicator.tsx       # Left-center-right spectrum
│       │       ├── 📄 AISummaryPanel.tsx      # Collapsible AI summary
│       │       ├── 📄 KnowledgeGraph.tsx      # Three.js 3D graph
│       │       ├── 📄 FlashcardDeck.tsx       # SM-2 review interface
│       │       ├── 📄 TipTapEditor.tsx        # Rich text note editor
│       │       ├── 📄 ThemeSwitcher.tsx       # 24-theme selector
│       │       ├── 📄 ExamCountdown.tsx       # Target exam countdown
│       │       ├── 📄 StreakCounter.tsx        # Gamification streak
│       │       └── 📄 AudioPlayer.tsx         # Article audio mode
│       │
│       ├── pages/                    # Route-Level Page Components (48 pages)
│       │   ├── public/
│       │   │   ├── 📄 Landing.tsx
│       │   │   ├── 📄 About.tsx
│       │   │   ├── 📄 Features.tsx
│       │   │   ├── 📄 TrustPage.tsx
│       │   │   └── 📄 Pricing.tsx
│       │   ├── auth/
│       │   │   ├── 📄 Login.tsx
│       │   │   ├── 📄 Register.tsx
│       │   │   └── 📄 ForgotPassword.tsx
│       │   ├── onboarding/
│       │   │   ├── 📄 OnboardingWizard.tsx
│       │   │   ├── 📄 steps/RoleSelection.tsx
│       │   │   ├── 📄 steps/GoalSetting.tsx
│       │   │   ├── 📄 steps/InterestMap.tsx
│       │   │   ├── 📄 steps/LanguagePreference.tsx
│       │   │   ├── 📄 steps/ExamSelection.tsx
│       │   │   ├── 📄 steps/RegionalFocus.tsx
│       │   │   ├── 📄 steps/ThemeSelection.tsx
│       │   │   └── 📄 steps/WorkspaceScaffold.tsx
│       │   ├── dashboard/
│       │   │   └── 📄 Dashboard.tsx
│       │   ├── feed/
│       │   │   ├── 📄 Feed.tsx
│       │   │   ├── 📄 Explore.tsx
│       │   │   └── 📄 Trending.tsx
│       │   ├── categories/
│       │   │   ├── 📄 CategoriesHub.tsx
│       │   │   ├── 📄 CategoryDetail.tsx
│       │   │   └── 📄 SubcategoryPage.tsx
│       │   ├── article/
│       │   │   ├── 📄 ArticleDetail.tsx
│       │   │   └── 📄 CredibilityDetail.tsx
│       │   ├── sources/
│       │   │   ├── 📄 SourceHub.tsx
│       │   │   ├── 📄 SourceDetail.tsx
│       │   │   └── 📄 SourceCompare.tsx
│       │   ├── workspace/
│       │   │   ├── 📄 WorkspaceHome.tsx
│       │   │   ├── 📄 SavedArticles.tsx
│       │   │   ├── 📄 Notes.tsx
│       │   │   ├── 📄 Collections.tsx
│       │   │   ├── 📄 Timelines.tsx
│       │   │   ├── 📄 Flashcards.tsx
│       │   │   ├── 📄 Dossiers.tsx
│       │   │   └── 📄 CreationTools.tsx
│       │   ├── exam/
│       │   │   ├── 📄 ExamHub.tsx
│       │   │   ├── 📄 MockTest.tsx
│       │   │   ├── 📄 EssayPractice.tsx
│       │   │   ├── 📄 InterviewPrep.tsx
│       │   │   └── 📄 PYQDatabase.tsx
│       │   ├── knowledge/
│       │   │   ├── 📄 KnowledgeHub.tsx
│       │   │   ├── 📄 TodaysSpecial.tsx
│       │   │   └── 📄 HistoryExplorer.tsx
│       │   ├── social/
│       │   │   ├── 📄 StudyGroups.tsx
│       │   │   ├── 📄 Forum.tsx
│       │   │   └── 📄 SocialNetwork.tsx
│       │   ├── teacher/
│       │   │   ├── 📄 TeacherHub.tsx
│       │   │   ├── 📄 Classroom.tsx
│       │   │   └── 📄 Assignments.tsx
│       │   ├── journalism/
│       │   │   └── 📄 JournalismHub.tsx
│       │   ├── ai/
│       │   │   └── 📄 AIAssistant.tsx
│       │   └── settings/
│       │       ├── 📄 Profile.tsx
│       │       ├── 📄 Settings.tsx
│       │       ├── 📄 ThemeCustomizer.tsx
│       │       ├── 📄 Security.tsx
│       │       └── 📄 Billing.tsx
│       │
│       ├── store/                    # Redux Toolkit
│       │   ├── 📄 index.ts
│       │   ├── 📄 authSlice.ts
│       │   ├── 📄 newsSlice.ts
│       │   ├── 📄 workspaceSlice.ts
│       │   ├── 📄 uiSlice.ts
│       │   └── 📄 themeSlice.ts
│       │
│       ├── hooks/                    # Custom React Hooks
│       │   ├── 📄 useAuth.ts
│       │   ├── 📄 useTheme.ts
│       │   ├── 📄 useArticles.ts
│       │   ├── 📄 useWorkspace.ts
│       │   ├── 📄 useKeyboard.ts
│       │   ├── 📄 useOffline.ts
│       │   └── 📄 useInfiniteScroll.ts
│       │
│       ├── services/                 # API Service Layer
│       │   ├── 📄 api.ts             # Axios base client
│       │   ├── 📄 authService.ts
│       │   ├── 📄 newsService.ts
│       │   ├── 📄 aiService.ts
│       │   ├── 📄 workspaceService.ts
│       │   └── 📄 examService.ts
│       │
│       ├── styles/
│       │   ├── 📄 index.css          # Global styles, Tailwind directives
│       │   ├── 📄 design-system.css  # All CSS custom properties (tokens)
│       │   ├── 📄 responsive.css     # Breakpoint utilities
│       │   ├── 📄 animations.css     # CSS animations, shimmer, gradients
│       │   └── themes/               # 24 theme definitions
│       │       ├── 📄 intelligence-blue.css
│       │       ├── 📄 midnight-ai.css
│       │       ├── 📄 global-dark.css
│       │       ├── 📄 premium-gold.css
│       │       ├── 📄 editorial-classic.css
│       │       ├── 📄 academic-calm.css
│       │       ├── 📄 high-contrast-black.css
│       │       ├── 📄 dyslexia-friendly.css
│       │       └── ... (16 more theme files)
│       │
│       ├── animations/               # Framer Motion Configuration
│       │   ├── 📄 springs.ts         # Spring physics configs
│       │   ├── 📄 transitions.ts     # Page + shared element transitions
│       │   ├── 📄 variants.ts        # Animation variants (fadeIn, slideUp, etc.)
│       │   └── 📄 gestures.ts        # Drag, swipe, pinch configurations
│       │
│       └── types/                    # TypeScript Type Definitions
│           ├── 📄 article.types.ts
│           ├── 📄 user.types.ts
│           ├── 📄 workspace.types.ts
│           ├── 📄 exam.types.ts
│           └── 📄 api.types.ts
│
├── 📂 mobile/                        # React Native + Expo (Android APK)
│   ├── 📄 app.json                   # Expo config
│   ├── 📄 eas.json                   # EAS Build config
│   ├── 📄 package.json
│   └── src/
│       ├── screens/                  # Core screens only (subset of web)
│       │   ├── 📄 HomeScreen.tsx
│       │   ├── 📄 ArticleScreen.tsx
│       │   ├── 📄 WorkspaceScreen.tsx
│       │   └── 📄 SettingsScreen.tsx
│       └── navigation/
│           └── 📄 AppNavigator.tsx
│
├── 📂 docs/
│   ├── architecture/
│   │   ├── 📄 system_architecture.png
│   │   ├── 📄 database_erd.png
│   │   ├── 📄 api_flow_diagram.png
│   │   ├── 📄 ai_pipeline_diagram.png
│   │   ├── 📄 deployment_diagram.png
│   │   └── 📄 microservice_map.png
│   ├── api/
│   │   ├── 📄 openapi.yaml           # Full OpenAPI 3.0 spec (200+ endpoints)
│   │   └── 📄 postman_collection.json
│   ├── research/
│   │   ├── 📄 paper_final.pdf
│   │   ├── 📄 literature_review.md
│   │   └── 📄 novelties_appendix.md
│   └── user_manual/
│       ├── 📄 user_manual.pdf
│       └── 📄 admin_guide.pdf
│
└── 📂 tests/
    ├── load/
    │   └── 📄 locustfile.py          # 200-user load test
    └── e2e/
        └── 📄 playwright.config.ts
```

---

## 📊 Folder Statistics

| Directory | Files | Purpose |
|---|---|---|
| backend/app/api/ | 25+ files | 200+ API endpoints |
| backend/app/models/ | 14 files | 50+ database tables |
| backend/app/services/ | 30+ files | All business logic |
| frontend/src/pages/ | 48 files | Complete page architecture |
| frontend/src/components/ | 30+ files | UI component library |
| frontend/src/styles/themes/ | 24 files | Premium theme system |
| docs/ | 10+ files | Complete documentation |

---

*Folder Structure Version: 3.0 — Production Architecture*
*SHESH9094 — GTU Final Year Major Project*
