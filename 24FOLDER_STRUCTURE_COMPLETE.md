# SHESH9094 — COMPLETE FOLDER STRUCTURE
## Every File, Every Directory, Every Config
## Agent: Put New Files Exactly Where This Map Says

---

> This is the single source of truth for the project structure.
> Before creating any new file, find where it belongs in this map.
> If the file type doesn't fit anywhere, ask the user before creating.

---

```
shesh9094/                                    ← PROJECT ROOT
│
├── CLAUDE.md                                 ← READ FIRST (agent context)
├── ARCHITECTURE_DECISIONS.md                 ← Why decisions were made
├── CODING_STANDARDS.md                       ← Code style rules
├── DATABASE_SCHEMA.md                        ← All 57 tables
├── API_CONTRACTS.md                          ← All endpoint contracts
├── ERROR_HANDLING.md                         ← Error patterns
├── COMPONENT_LIBRARY.md                      ← All UI components
├── STATE_MANAGEMENT.md                       ← Redux + RTK Query
├── THEME_SYSTEM.md                           ← 24 themes + CSS vars
├── TESTING_GUIDE.md                          ← How to write/run tests
├── PROGRESS_TRACKER.md                       ← What is built vs pending
├── WEBSOCKET_GUIDE.md                        ← WebSocket architecture
├── AI_PIPELINE_REFERENCE.md                  ← All AI models reference
├── SCRIPTS_REFERENCE.md                      ← All management scripts
├── AGENT_INSTRUCTIONS.md                     ← Detailed agent rules
├── .env.example                              ← Environment template
├── .gitignore                                ← Git ignore rules
├── docker-compose.dev.yml                    ← Local dev infrastructure
├── docker-compose.yml                        ← Production deployment
├── Makefile                                  ← Common command shortcuts
│
├── .github/
│   └── workflows/
│       ├── deploy.yml                        ← CI/CD: lint+test+build+deploy
│       ├── test.yml                          ← PR: run tests only
│       └── security.yml                      ← Weekly: security scans
│
│
├── backend/                                  ← PYTHON FASTAPI BACKEND
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                           ← FastAPI app, lifespan, middleware
│   │   ├── config.py                         ← Pydantic Settings (all env vars)
│   │   ├── database.py                       ← AsyncEngine, AsyncSessionLocal, get_db
│   │   ├── dependencies.py                   ← Shared DI: current_user, rate_limiter
│   │   │
│   │   ├── middleware/
│   │   │   ├── admin_auth.py                 ← Blocks non-admin from /admin/* routes
│   │   │   ├── cors.py                       ← CORS configuration
│   │   │   ├── logging.py                    ← Request/response logging
│   │   │   └── security_headers.py           ← CSP, X-Frame-Options, etc.
│   │   │
│   │   ├── modules/
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── router.py                 ← /api/v1/auth/* endpoints
│   │   │   │   ├── service.py                ← AuthService (login, register, oauth, 2fa)
│   │   │   │   ├── repository.py             ← UserRepository (DB queries)
│   │   │   │   ├── schemas.py                ← LoginRequest, RegisterRequest, UserResponse
│   │   │   │   ├── models.py                 ← User, UserCredentials, OAuthAccount, Session
│   │   │   │   ├── jwt.py                    ← Token creation and validation
│   │   │   │   ├── oauth.py                  ← Google and GitHub OAuth handlers
│   │   │   │   └── two_factor.py             ← TOTP and WebAuthn helpers
│   │   │   │
│   │   │   ├── news/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── router.py                 ← /api/v1/news/* endpoints
│   │   │   │   ├── service.py                ← NewsService (feed, trending, search)
│   │   │   │   ├── repository.py             ← ArticleRepository (DB queries)
│   │   │   │   ├── schemas.py                ← ArticleResponse, FeedResponse
│   │   │   │   ├── models.py                 ← Article, Source, StoryCluster, Country
│   │   │   │   ├── scraper.py                ← NewsAPI + RSS scrapers
│   │   │   │   ├── es_indexer.py             ← Elasticsearch indexing + deduplication
│   │   │   │   └── es_mapping.py             ← Elasticsearch index mapping definition
│   │   │   │
│   │   │   ├── ai/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── router.py                 ← /api/v1/ai/* endpoints
│   │   │   │   ├── pipeline.py               ← 10-stage pipeline orchestrator
│   │   │   │   ├── hf_client.py              ← HuggingFace API wrapper (cache+retry)
│   │   │   │   ├── text_extractor.py         ← Stage 1: trafilatura + BS4
│   │   │   │   ├── language_detector.py      ← Stage 2: langdetect
│   │   │   │   ├── ner_extractor.py          ← Stage 3: spaCy NER
│   │   │   │   ├── category_classifier.py    ← Stage 4: BART-MNLI zero-shot
│   │   │   │   ├── embedder.py               ← Stage 5: MiniLM-L6-v2 embeddings
│   │   │   │   ├── credibility.py            ← Stage 6: 6-dim RF credibility scorer
│   │   │   │   ├── bias_classifier.py        ← Stage 7: RoBERTa bias spectrum
│   │   │   │   ├── summarizer.py             ← Stage 8: BART-CNN summarizer
│   │   │   │   ├── knowledge_graph.py        ← Stage 10: entity graph updater
│   │   │   │   ├── journalism_classifier.py  ← Breaking/Analysis/Opinion classifier
│   │   │   │   ├── translator.py             ← Helsinki-NLP opus-mt translation
│   │   │   │   ├── tts.py                    ← Text-to-speech (facebook/mms-tts)
│   │   │   │   ├── chat.py                   ← AI Assistant SSE streaming
│   │   │   │   ├── story_comparator.py       ← Cross-source comparison generator
│   │   │   │   └── schemas.py                ← SummarizeRequest, TranslateRequest
│   │   │   │
│   │   │   ├── workspace/
│   │   │   │   ├── router.py                 ← /api/v1/workspace/* + /api/v1/notes/*
│   │   │   │   ├── service.py                ← WorkspaceService, NoteService
│   │   │   │   ├── repository.py             ← NoteRepository, WorkspaceRepository
│   │   │   │   ├── schemas.py                ← NoteResponse, CreateNoteRequest
│   │   │   │   ├── models.py                 ← Workspace, Note, NoteVersion, Highlight
│   │   │   │   └── crdt.py                   ← CRDT conflict resolution utilities
│   │   │   │
│   │   │   ├── exam/
│   │   │   │   ├── router.py                 ← /api/v1/exam/* endpoints
│   │   │   │   ├── service.py                ← ExamService
│   │   │   │   ├── repository.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py                 ← UPSCTopic, QuestionBank, StudyStreak
│   │   │   │   ├── upsc_classifier.py        ← LR+TFIDF UPSC relevance model
│   │   │   │   ├── topic_mapper.py           ← Maps articles to UPSC syllabus nodes
│   │   │   │   └── mcq_generator.py          ← MCQ generation + T5 entailment filter
│   │   │   │
│   │   │   ├── social/
│   │   │   │   ├── router.py                 ← /api/v1/social/* endpoints
│   │   │   │   ├── service.py
│   │   │   │   ├── repository.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py                 ← Follow, ReadingList, Achievement, Bookmark
│   │   │   │   └── achievements.py           ← Achievement unlock logic
│   │   │   │
│   │   │   ├── markets/
│   │   │   │   ├── router.py                 ← /api/v1/markets/* endpoints
│   │   │   │   ├── service.py
│   │   │   │   ├── repository.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py
│   │   │   │   ├── yfinance_client.py        ← yfinance wrapper with caching
│   │   │   │   ├── coingecko_client.py       ← CoinGecko API wrapper
│   │   │   │   └── forex_client.py           ← ExchangeRate-API wrapper
│   │   │   │
│   │   │   ├── sports/
│   │   │   │   ├── router.py                 ← /api/v1/sports/* endpoints
│   │   │   │   ├── service.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py
│   │   │   │   ├── cricapi_client.py         ← CricAPI wrapper
│   │   │   │   └── football_client.py        ← football-data.org wrapper
│   │   │   │
│   │   │   ├── library/
│   │   │   │   ├── router.py                 ← /api/v1/library/* endpoints
│   │   │   │   ├── service.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py                 ← Book, ReadingProgress
│   │   │   │   └── gutenberg_client.py       ← Project Gutenberg API wrapper
│   │   │   │
│   │   │   ├── analytics/
│   │   │   │   ├── router.py                 ← /api/v1/analytics/* endpoints
│   │   │   │   ├── service.py
│   │   │   │   ├── repository.py
│   │   │   │   ├── schemas.py
│   │   │   │   ├── models.py                 ← ReadEvent, FeatureUsage, SearchQuery
│   │   │   │   ├── hhi_diversity.py          ← HHI score computation
│   │   │   │   └── federated_aggregator.py   ← FedAvg gradient aggregation
│   │   │   │
│   │   │   ├── admin/
│   │   │   │   ├── router.py                 ← /api/v1/admin/* (devmontu.43 only)
│   │   │   │   ├── service.py
│   │   │   │   ├── schemas.py
│   │   │   │   └── audit_logger.py           ← Writes to admin_audit_log (INSERT only)
│   │   │   │
│   │   │   └── config/
│   │   │       ├── router.py                 ← /api/v1/config/*
│   │   │       ├── models.py                 ← FeatureFlag, OnboardingState
│   │   │       └── feature_flags.py          ← is_enabled() helper
│   │   │
│   │   ├── cache.py                          ← Redis cache client (DB 1)
│   │   │
│   │   └── websocket/
│   │       ├── manager.py                    ← WebSocketManager (connection registry)
│   │       ├── router.py                     ← /ws WebSocket endpoint
│   │       └── publishers.py                 ← Publish events to Redis Pub/Sub (DB 2)
│   │
│   ├── workers/
│   │   ├── celery_app.py                     ← Celery application config
│   │   ├── tasks.py                          ← All task definitions
│   │   ├── scheduler.py                      ← Celery Beat schedule
│   │   └── publishers.py                     ← Redis Pub/Sub publish helpers
│   │
│   ├── alembic/
│   │   ├── env.py                            ← Alembic environment config
│   │   ├── script.py.mako                    ← Migration template
│   │   └── versions/                         ← Generated migration files
│   │       ├── 001_initial_schema.py
│   │       ├── 002_add_ipfs_verification.py
│   │       └── ...
│   │
│   ├── scripts/
│   │   ├── seed_all.py                       ← Run all seeds in order
│   │   ├── seed_countries.py
│   │   ├── seed_languages.py
│   │   ├── seed_sources.py
│   │   ├── seed_upsc_topics.py
│   │   ├── seed_feature_flags.py
│   │   ├── create_admin.py
│   │   ├── reset_admin_password.py
│   │   ├── toggle_feature_flag.py
│   │   ├── reprocess_articles.py
│   │   ├── refresh_source_reputations.py
│   │   ├── rebuild_elasticsearch_index.py
│   │   ├── rebuild_knowledge_graph.py
│   │   ├── cleanup_old_data.py
│   │   ├── export_user_data.py
│   │   ├── check_db_health.py
│   │   ├── run_migrations.py
│   │   ├── create_migration.py
│   │   ├── test_hf_connection.py
│   │   ├── test_redis_connection.py
│   │   ├── test_elasticsearch_connection.py
│   │   ├── check_celery_health.py
│   │   └── generate_metrics_report.py
│   │
│   ├── tests/
│   │   ├── conftest.py                       ← Shared fixtures (db, auth, mocks)
│   │   ├── unit/
│   │   │   ├── test_credibility.py
│   │   │   ├── test_bias_classifier.py
│   │   │   ├── test_summarizer.py
│   │   │   ├── test_hhi_diversity.py
│   │   │   ├── test_deduplicator.py
│   │   │   ├── test_upsc_classifier.py
│   │   │   ├── test_mcq_generator.py
│   │   │   ├── test_auth_service.py
│   │   │   ├── test_news_service.py
│   │   │   ├── test_workspace_service.py
│   │   │   └── test_exam_service.py
│   │   ├── integration/
│   │   │   ├── test_auth_api.py
│   │   │   ├── test_news_api.py
│   │   │   ├── test_admin_api.py
│   │   │   ├── test_workspace_api.py
│   │   │   └── test_exam_api.py
│   │   └── load/
│   │       └── locustfile.py
│   │
│   ├── Dockerfile
│   ├── pyproject.toml                        ← pytest, ruff, mypy, coverage config
│   ├── requirements.txt
│   └── .env                                  ← NEVER COMMIT — in .gitignore
│
│
├── frontend/                                 ← REACT 18 + TYPESCRIPT FRONTEND
│   │
│   ├── src/
│   │   ├── main.tsx                          ← React app entry point
│   │   ├── App.tsx                           ← Router, auth init, WS connect
│   │   │
│   │   ├── app/
│   │   │   ├── store.ts                      ← Redux store configuration
│   │   │   ├── hooks.ts                      ← useAppDispatch, useAppSelector
│   │   │   └── api/
│   │   │       ├── newsApi.ts                ← RTK Query: news endpoints
│   │   │       ├── aiApi.ts                  ← RTK Query: AI feature endpoints
│   │   │       ├── workspaceApi.ts           ← RTK Query: notes + workspace
│   │   │       ├── marketsApi.ts             ← RTK Query: markets endpoints
│   │   │       ├── sportsApi.ts              ← RTK Query: sports endpoints
│   │   │       ├── libraryApi.ts             ← RTK Query: library endpoints
│   │   │       ├── examApi.ts                ← RTK Query: exam hub endpoints
│   │   │       ├── socialApi.ts              ← RTK Query: social endpoints
│   │   │       └── configApi.ts              ← RTK Query: feature flags
│   │   │
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Badge.tsx
│   │   │   │   ├── Skeleton.tsx
│   │   │   │   ├── Spinner.tsx
│   │   │   │   ├── Avatar.tsx
│   │   │   │   ├── Divider.tsx
│   │   │   │   └── index.ts                  ← Barrel export
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   ├── PageContainer.tsx
│   │   │   │   ├── InfiniteScrollFeed.tsx
│   │   │   │   ├── navItems.ts               ← All navigation items definition
│   │   │   │   └── AppShell.tsx              ← Wraps all authenticated pages
│   │   │   ├── article/
│   │   │   │   ├── ArticleCard.tsx
│   │   │   │   ├── CredibilityPanel.tsx
│   │   │   │   ├── CredibilityBadge.tsx
│   │   │   │   ├── BiasSpectrumMeter.tsx
│   │   │   │   ├── JournalismTypeBadge.tsx
│   │   │   │   ├── FloatingActionToolbar.tsx
│   │   │   │   ├── AudioPlayer.tsx
│   │   │   │   ├── TextSelectionPopup.tsx
│   │   │   │   ├── StoryTimeline.tsx
│   │   │   │   └── ArticleCardSkeleton.tsx
│   │   │   ├── workspace/
│   │   │   │   ├── NoteEditor.tsx
│   │   │   │   ├── WorkspaceTree.tsx
│   │   │   │   ├── FlashCard.tsx
│   │   │   │   └── extensions/               ← TipTap custom extensions
│   │   │   │       ├── ArticleCitation.ts
│   │   │   │       ├── UPSCTopicTag.ts
│   │   │   │       └── MathKaTeX.ts
│   │   │   ├── charts/
│   │   │   │   ├── StockChart.tsx
│   │   │   │   ├── ActivityGrid.tsx
│   │   │   │   └── CredibilityHistoryChart.tsx
│   │   │   ├── exam/
│   │   │   │   ├── QuizCard.tsx
│   │   │   │   ├── TopicCoverageMap.tsx
│   │   │   │   └── StudyStreakCalendar.tsx
│   │   │   └── shared/
│   │   │       ├── EmptyState.tsx
│   │   │       ├── ErrorFallback.tsx
│   │   │       ├── OfflineBanner.tsx
│   │   │       ├── CountrySelector.tsx
│   │   │       ├── LanguageSelector.tsx
│   │   │       └── ThemePicker.tsx
│   │   │
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── authSlice.ts
│   │   │   │   ├── onboardingSlice.ts
│   │   │   │   ├── LoginPage.tsx             ← Screen 006
│   │   │   │   ├── RegisterPage.tsx          ← Screen 007
│   │   │   │   ├── ForgotPassword.tsx        ← Screen 008
│   │   │   │   ├── VerifyEmail.tsx           ← Screen 009
│   │   │   │   └── onboarding/
│   │   │   │       ├── OnboardingWizard.tsx
│   │   │   │       ├── Step1Role.tsx
│   │   │   │       ├── Step2Goals.tsx
│   │   │   │       ├── Step3Country.tsx
│   │   │   │       ├── Step4Language.tsx
│   │   │   │       ├── Step5Age.tsx
│   │   │   │       ├── Step6Interests.tsx
│   │   │   │       ├── Step7Theme.tsx
│   │   │   │       └── Step8Scaffold.tsx
│   │   │   ├── ui/
│   │   │   │   └── uiSlice.ts
│   │   │   ├── home/
│   │   │   │   ├── Dashboard.tsx             ← Screen 020
│   │   │   │   ├── BreakingNewsStrip.tsx
│   │   │   │   ├── AIDigestWidget.tsx
│   │   │   │   └── TrendingTabs.tsx
│   │   │   ├── article/
│   │   │   │   ├── ArticleDetail.tsx         ← Screen 021
│   │   │   │   ├── RelatedArticles.tsx
│   │   │   │   └── SourceComparison.tsx
│   │   │   ├── trending/
│   │   │   │   ├── LocalTrending.tsx         ← Screen 022
│   │   │   │   └── GlobalTrending.tsx        ← Screen 023
│   │   │   ├── explore/
│   │   │   │   └── ExplorePage.tsx           ← Screen 024
│   │   │   ├── categories/
│   │   │   │   ├── CategoriesHub.tsx         ← Screen 025
│   │   │   │   └── CategoryDetail.tsx        ← Screen 026
│   │   │   ├── sports/
│   │   │   │   ├── SportsHub.tsx             ← Screen 027
│   │   │   │   └── SportDetail.tsx           ← Screen 028
│   │   │   ├── markets/
│   │   │   │   ├── MarketsHub.tsx            ← Screen 029
│   │   │   │   ├── StockDetail.tsx           ← Screen 030
│   │   │   │   └── MarketTicker.tsx
│   │   │   ├── library/
│   │   │   │   ├── LibraryPage.tsx           ← Screen 031
│   │   │   │   └── BookReader.tsx            ← Screen 032
│   │   │   ├── novels/
│   │   │   │   ├── NovelHub.tsx              ← Screen 033
│   │   │   │   └── NovelReader.tsx           ← Screen 034
│   │   │   ├── workspace/
│   │   │   │   ├── WorkspaceRoot.tsx         ← Screen 035
│   │   │   │   └── WorkspaceDocument.tsx     ← Screen 036
│   │   │   ├── notes/
│   │   │   │   ├── NotesRoot.tsx             ← Screen 037
│   │   │   │   └── NoteEditorPage.tsx        ← Screen 038
│   │   │   ├── exam/
│   │   │   │   └── ExamHub.tsx              ← Screen 039
│   │   │   ├── knowledge-hub/
│   │   │   │   └── KnowledgeHub.tsx          ← Screen 040
│   │   │   ├── teacher/
│   │   │   │   └── TeacherHub.tsx            ← Screen 041
│   │   │   ├── journalism/
│   │   │   │   └── JournalismHub.tsx         ← Screen 042
│   │   │   ├── ai-assistant/
│   │   │   │   └── AIAssistant.tsx           ← Screen 043
│   │   │   ├── knowledge-graph/
│   │   │   │   └── KnowledgeGraph.tsx        ← Screen 044 (Three.js r128)
│   │   │   ├── history/
│   │   │   │   └── HistoryPage.tsx           ← Screen 045
│   │   │   ├── profile/
│   │   │   │   ├── ProfilePage.tsx           ← Screen 046/047
│   │   │   │   └── SettingsPage.tsx          ← Screen 048
│   │   │   ├── sources/
│   │   │   │   └── SourceIntelligence.tsx    ← Screen 049
│   │   │   ├── search/
│   │   │   │   └── SearchOverlay.tsx         ← Screen 050
│   │   │   ├── today/
│   │   │   │   └── TodaysSpecial.tsx         ← Screen 051
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.tsx        ← Screen 052
│   │   │       ├── AdminUsers.tsx            ← Screen 053
│   │   │       ├── AdminContent.tsx          ← Screen 054
│   │   │       ├── AdminPayments.tsx         ← Screen 055
│   │   │       ├── AdminFeatureFlags.tsx     ← Screen 056
│   │   │       ├── AdminAnnouncements.tsx    ← Screen 057
│   │   │       ├── AdminSecurity.tsx         ← Screen 058
│   │   │       └── AdminAnalytics.tsx        ← Screen 059
│   │   │
│   │   ├── hooks/
│   │   │   ├── useTheme.ts
│   │   │   ├── useAuth.ts
│   │   │   ├── useAudioPlayer.ts
│   │   │   ├── useArticleActions.ts
│   │   │   ├── useNetworkStatus.ts
│   │   │   ├── useSearch.ts
│   │   │   ├── useWebSocket.ts
│   │   │   ├── useFeatureFlag.ts
│   │   │   ├── useIntersectionObserver.ts
│   │   │   ├── useDebounce.ts
│   │   │   └── useLocalStorage.ts
│   │   │
│   │   ├── services/
│   │   │   ├── websocketService.ts           ← WebSocket singleton
│   │   │   ├── offlineQueue.ts               ← IndexedDB offline write queue
│   │   │   └── syncManager.ts               ← Background sync on reconnect
│   │   │
│   │   ├── themes/
│   │   │   ├── index.ts                      ← THEME_NAMES, loadTheme()
│   │   │   ├── variables.css                 ← All CSS variable declarations
│   │   │   ├── intelligence-blue-dark.css
│   │   │   ├── intelligence-blue-light.css
│   │   │   ├── global-dark.css
│   │   │   ├── editorial-classic-light.css
│   │   │   ├── editorial-classic-dark.css
│   │   │   ├── academic-calm.css
│   │   │   ├── exam-focus-green.css
│   │   │   ├── exam-focus-minimal.css
│   │   │   ├── premium-gold-dark.css
│   │   │   ├── premium-gold-light.css
│   │   │   ├── midnight-ai.css
│   │   │   ├── neon-cyber.css
│   │   │   ├── warm-sunset.css
│   │   │   ├── forest-green.css
│   │   │   ├── arctic-white.css
│   │   │   ├── deep-ocean.css
│   │   │   ├── rose-quartz.css
│   │   │   ├── amber-glow.css
│   │   │   ├── carbon-black.css
│   │   │   ├── lavender-mist.css
│   │   │   ├── paper-and-ink.css
│   │   │   ├── minimal-glass.css
│   │   │   ├── saffron-india.css
│   │   │   └── jade-dynasty.css
│   │   │
│   │   ├── i18n/
│   │   │   ├── index.ts                      ← i18next configuration
│   │   │   ├── en.json                       ← English (default)
│   │   │   ├── hi.json                       ← Hindi
│   │   │   ├── bn.json                       ← Bengali
│   │   │   ├── ta.json                       ← Tamil
│   │   │   ├── te.json                       ← Telugu
│   │   │   ├── kn.json                       ← Kannada
│   │   │   ├── mr.json                       ← Marathi
│   │   │   ├── gu.json                       ← Gujarati
│   │   │   ├── ml.json                       ← Malayalam
│   │   │   ├── pa.json                       ← Punjabi
│   │   │   ├── or.json                       ← Odia
│   │   │   ├── ur.json                       ← Urdu
│   │   │   ├── ar.json                       ← Arabic (RTL)
│   │   │   ├── es.json                       ← Spanish
│   │   │   ├── fr.json                       ← French
│   │   │   ├── de.json                       ← German
│   │   │   ├── pt.json                       ← Portuguese
│   │   │   ├── ru.json                       ← Russian
│   │   │   ├── ja.json                       ← Japanese
│   │   │   ├── ko.json                       ← Korean
│   │   │   ├── zh-CN.json                    ← Chinese Simplified
│   │   │   └── zh-TW.json                    ← Chinese Traditional
│   │   │
│   │   ├── types/
│   │   │   ├── article.ts                    ← Article, FeedResponse, JournalismType
│   │   │   ├── user.ts                       ← User, UserRole, UserPlan
│   │   │   ├── workspace.ts                  ← Note, Workspace, FlashCard
│   │   │   ├── markets.ts                    ← StockData, MarketOverview
│   │   │   ├── exam.ts                       ← UPSCTopic, Question, StudyStreak
│   │   │   └── global.d.ts                   ← Global type augmentations
│   │   │
│   │   └── utils/
│   │       ├── toast.ts                      ← Toast notification helpers
│   │       ├── time.ts                       ← formatRelativeTime, formatDate
│   │       ├── validators.ts                 ← Email, password, URL validators
│   │       ├── theme.ts                      ← applyTheme(), getActiveTheme()
│   │       ├── credibility.ts                ← getCredibilityColor(), formatScore()
│   │       └── offline.ts                    ← IndexedDB queue helpers
│   │
│   ├── public/
│   │   ├── manifest.json                     ← PWA manifest
│   │   ├── sw.ts                             ← Workbox service worker
│   │   ├── robots.txt
│   │   ├── favicon.ico
│   │   └── icons/
│   │       ├── icon-192.png
│   │       └── icon-512.png
│   │
│   ├── tests/
│   │   ├── e2e/
│   │   │   ├── auth.spec.ts
│   │   │   ├── article.spec.ts
│   │   │   ├── onboarding.spec.ts
│   │   │   ├── workspace.spec.ts
│   │   │   ├── admin.spec.ts
│   │   │   └── themes.spec.ts
│   │   └── fixtures/                         ← Playwright fixture data
│   │
│   ├── test-utils/
│   │   ├── setup.ts                          ← Vitest global setup
│   │   ├── renderWithProviders.tsx           ← Redux-wrapped render helper
│   │   ├── msw-handlers.ts                   ← MSW API mock handlers
│   │   └── fixtures.ts                       ← Mock data (mockArticle, mockUser)
│   │
│   ├── package.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   ├── playwright.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── postcss.config.js
│   ├── .eslintrc.cjs
│   ├── .prettierrc
│   └── .env.local                            ← NEVER COMMIT — in .gitignore
│
│
└── docs/                                     ← PROJECT DOCUMENTATION
    ├── architecture/                         ← Draw.io diagram exports
    │   ├── system_architecture.png
    │   ├── ai_pipeline.png
    │   ├── er_diagram.png
    │   ├── deployment.png
    │   └── hhi_algorithm.png
    ├── api/
    │   └── openapi.json                      ← Auto-generated from FastAPI
    └── user_manual.pdf
```

---

## QUICK FILE FINDER

| What you're adding | Where it goes |
|---|---|
| New API endpoint | backend/app/modules/[module]/router.py |
| New business logic | backend/app/modules/[module]/service.py |
| New database query | backend/app/modules/[module]/repository.py |
| New Pydantic schema | backend/app/modules/[module]/schemas.py |
| New SQLAlchemy model | backend/app/modules/[module]/models.py |
| New Celery task | backend/workers/tasks.py |
| New AI feature | backend/app/modules/ai/[name].py |
| New management script | backend/scripts/[name].py + SCRIPTS_REFERENCE.md |
| New database migration | alembic revision --autogenerate (auto-generated) |
| New React page | frontend/src/features/[feature]/[Name]Page.tsx |
| New shared component | frontend/src/components/[category]/[Name].tsx + COMPONENT_LIBRARY.md |
| New custom hook | frontend/src/hooks/use[Name].ts + COMPONENT_LIBRARY.md |
| New TypeScript type | frontend/src/types/[domain].ts |
| New RTK Query slice | frontend/src/app/api/[name]Api.ts |
| New Redux slice | frontend/src/features/[feature]/[name]Slice.ts |
| New theme CSS | frontend/src/themes/[theme-name].css + THEME_SYSTEM.md |
| New i18n translation | frontend/src/i18n/[lang].json |
| New backend unit test | backend/tests/unit/test_[module].py |
| New integration test | backend/tests/integration/test_[module]_api.py |
| New E2E test | frontend/tests/e2e/[feature].spec.ts |
