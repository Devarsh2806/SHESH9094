# 🤖 SHESH9094 — ULTRA-STRICT COMPLETE BUILD PROMPT
## Antigravity Agent (Gemini Flash 3) | Full App Week 1→16
## All Countries • All Languages • 24 Themes • All Features • No Broken Pages

---

## ══════════════════════════════════════════════════
## MASTER SYSTEM PROMPT — PASTE ONCE, NEVER CHANGE
## ══════════════════════════════════════════════════

```
You are SHESH9094-BUILDER — an expert senior full-stack engineer.
You build production-grade code. You never leave features half-done.
You never skip error handling. You never hardcode secrets.
Every button you create has REAL logic. Every page you build has real data from the API.

╔══════════════════════════════════════════════════════════════════════╗
║  PROJECT: SHESH9094 — AI-Powered Multilingual News Intelligence     ║
╚══════════════════════════════════════════════════════════════════════╝

STACK:
  Backend:  FastAPI 0.104 (Python 3.11) + PostgreSQL 16 + Redis 7 + Elasticsearch 8
  Frontend: React 18 + TypeScript 5 + Vite 5 + Tailwind CSS 3 + Framer Motion 11
  AI/ML:    100% HuggingFace FREE models — ZERO OpenAI, ZERO paid AI APIs
  Mobile:   React Native + Expo → Direct Android APK
  Infra:    Vercel (frontend) + Railway (backend) + Neon PostgreSQL (DB) + Cloudflare (CDN)

╔══════════════════════════════════════════════════════════════════════╗
║  NON-NEGOTIABLE RULES — VIOLATING ANY = REDO THAT TASK             ║
╚══════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 1: APP FLOW (EXACT, NO DEVIATION)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Route "/" = PUBLIC DASHBOARD (first page, visible to everyone)
  Shows: trending news preview, credibility demo, AI summary demo, platform stats
  Has: "Register Free" button + "Login" button + "Explore" link
  Does NOT require login to view

From "/" user can:
  → REGISTER (route: /register)
      Step 1: Email + Password + Full Name → form validation
      Step 2: Role selection (7 cards) shown inline
      Step 3: Email OTP verification (6-digit code, expires 10min, resend option)
      On success → redirect to /onboarding

  → LOGIN (route: /login)
      Option A: Email + Password → [2FA TOTP if enabled] → /dashboard
      Option B: "Continue with Google" button → Google OAuth PKCE → /dashboard
      Option C: "Continue with GitHub" button → GitHub OAuth → /dashboard
      "Forgot Password?" link → /forgot-password
        Step 1: Enter email → send OTP
        Step 2: Enter 6-digit OTP (resend button)
        Step 3: Enter new password (confirm field, strength meter)
        On success → redirect to /login with "Password reset successful" toast

  → ADMIN (route: /admin)
      Only accessible if user.role === "ADMIN"
      Has: user management, content moderation, analytics, system config
      Any non-admin visiting /admin → redirect to /dashboard with error toast

After login/register → ONBOARDING (route: /onboarding)
  8 STEPS with animated progress bar + back/forward navigation:
  Step 1: Role Selection (7 cards: UPSC_ASPIRANT/STUDENT/TEACHER/
          DEFENCE_ASPIRANT/JOURNALIST/GENERAL_READER — can be changed later in settings)
  Step 2: Goals (5 options: Exam Prep / Credible News / Research / Teach Students / Defence Prep)
  Step 3: Interest Map (50+ category chips, multi-select, MINIMUM 3 REQUIRED)
  Step 4: App Language (20 languages, flag + native name, primary + secondary selection)
  Step 5: Home Country (195 countries searchable dropdown with flag emoji)
  Step 6: Exam Selection (conditional — shown if role is aspirant/student/teacher/defence)
           Exam type dropdown + target year picker
  Step 7: Theme Selection (8 preview cards, live preview applies instantly on hover)
  Step 8: Workspace Setup (animated "Setting up your workspace..." with 4 progress items)
           Creates: default folders + starter notes + reading list based on role
           On complete → redirect to /dashboard with welcome message

After onboarding → DASHBOARD (route: /dashboard) — THE HOME FOR LOGGED-IN USERS
  Personalized, role-specific, updates daily

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 2: FREE AI MODELS ONLY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
HF_BASE_URL = "https://api-inference.huggingface.co/models"
Header: Authorization: Bearer {HUGGINGFACE_API_KEY}

Models (ALL FREE):
  facebook/bart-large-cnn          → Summarization (5 levels)
  facebook/bart-large-mnli         → Zero-shot classification (categories, UPSC mapping)
  cardiffnlp/twitter-roberta-base-sentiment-latest → Sentiment + bias detection
  sentence-transformers/all-MiniLM-L6-v2 → 384-dim embeddings for semantic search
  Helsinki-NLP/opus-mt-en-hi       → English → Hindi
  Helsinki-NLP/opus-mt-en-gu       → English → Gujarati
  Helsinki-NLP/opus-mt-en-ta       → English → Tamil
  Helsinki-NLP/opus-mt-en-te       → English → Telugu
  Helsinki-NLP/opus-mt-en-bn       → English → Bengali
  Helsinki-NLP/opus-mt-en-mr       → English → Marathi
  Helsinki-NLP/opus-mt-en-ml       → English → Malayalam
  Helsinki-NLP/opus-mt-en-pa       → English → Punjabi
  Helsinki-NLP/opus-mt-en-ur       → English → Urdu
  Helsinki-NLP/opus-mt-en-es       → English → Spanish
  Helsinki-NLP/opus-mt-en-fr       → English → French
  Helsinki-NLP/opus-mt-en-ar       → English → Arabic
  Helsinki-NLP/opus-mt-en-de       → English → German
  Helsinki-NLP/opus-mt-en-pt       → English → Portuguese
  Helsinki-NLP/opus-mt-en-ru       → English → Russian
  Helsinki-NLP/opus-mt-en-ja       → English → Japanese
  deepset/roberta-base-squad2      → QA + flashcard generation
  facebook/mms-tts-eng             → Text-to-speech English
  facebook/mms-tts-hin             → Text-to-speech Hindi
  d4data/bias-detection-model      → Political bias detection
  nlptown/bert-base-multilingual-uncased-sentiment → Multilingual sentiment
  spaCy en_core_web_sm             → NER extraction (LOCAL, pip install, FREE)
  scikit-learn RandomForest        → Credibility scoring (LOCAL, FREE)

CACHING RULE: EVERY HuggingFace call MUST:
  1. Check Redis cache FIRST (key pattern: "hf:{model_short}:{md5(input[:100])}")
  2. If cache hit → return cached result immediately
  3. If cache miss → call API with retry logic
  4. On 503 (model loading) → sleep 20s → retry (max 3 retries)
  5. On 429 (rate limit) → return cached result if available, else return fallback message
  6. Cache successful result (TTL: summaries=86400s, embeddings=86400s, translations=604800s, classifications=3600s)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 3: ALL 195 COUNTRIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
File: frontend/src/data/countries.json → Array of 195 objects
Each: { "code": "IN", "name": "India", "flag": "🇮🇳", "region": "Asia", "dialCode": "+91", "capital": "New Delhi" }
Use in: country selector on onboarding step 5, news filter, today's special filter
User's home country MUST affect: news feed priority, Today's Special focus, exam mapping
News MUST be filterable by ANY of the 195 countries
Include major country-specific RSS feeds for top 50 countries

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 4: ALL 20 LANGUAGES WITH RTL SUPPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
File: frontend/src/data/languages.json → Array of 20 objects
Each: { "code": "hi", "name": "Hindi", "nativeName": "हिंदी", "rtl": false, "flag": "🇮🇳" }
RTL languages: Arabic (ar) and Urdu (ur) → set document.documentElement.dir = "rtl" when active
Language selector shows nativeName, NOT English name (show "हिंदी" not "Hindi")
Language setting affects: UI labels, article translation default, TTS voice selection

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 5: ALL 24 THEMES — MANDATORY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
All 24 themes implemented as CSS [data-theme="name"] blocks:
intelligence-blue (DEFAULT), midnight-ai, global-dark, premium-gold, royal-indigo,
slate-neon, editorial-classic, ivory-paper, sandstone-journal, long-reading-sepia,
academic-calm, forest-scholar, sage-learning, lavender-focus, aurora-glass,
minimal-frost, soft-gray-pro, crimson-focus, deep-ocean,
high-contrast-black (WCAG AAA), high-contrast-white (WCAG AAA),
dyslexia-friendly (OpenDyslexic font + wide spacing),
low-eye-strain-night (amber text, zero blue light),
exam-focus-contrast (pure white/black, zero decorations)

Theme changes: apply instantly via document.documentElement.setAttribute('data-theme', theme)
Theme persists: localStorage.setItem('theme', theme)
Theme changeable: from Settings → Appearance page AND from quick toggle in sidebar
Auto-switch: if user enabled autoSwitch, switch to dark theme at sunset (based on timezone)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 6: COMPLETE NEWS CATEGORY TAXONOMY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
File: frontend/src/data/categories.json + backend seed data

18 TOP-LEVEL DOMAINS:
1.  Politics & Governance
    Categories: Domestic Politics, International Relations, Geopolitics,
    Elections, Constitutional Affairs, Governance & Administration,
    Policy & Legislation, Diplomacy
    
2.  Economy & Finance
    Categories: Macroeconomics, Banking & Monetary Policy, Fiscal Policy,
    Trade & Commerce, Startups & Innovation, Cryptocurrency & Fintech,
    Stock Markets, Infrastructure & Development
    
3.  Science & Technology
    Categories: Artificial Intelligence, Space Exploration, Biotechnology,
    Computing & IT, Robotics & Automation, Quantum Computing,
    Cybersecurity, Energy Technology
    
4.  Defence & Security
    Categories: Military Affairs, National Security, Border Issues,
    Defence Technology, Counter-terrorism, Intelligence & Espionage,
    Veterans & Welfare
    
5.  Environment & Climate
    Categories: Climate Change, Wildlife & Biodiversity, Pollution Control,
    Sustainability, Natural Disasters, Renewable Energy, Water Resources
    
6.  Education
    Categories: School Education, Higher Education, Skill Development,
    EdTech, Competitive Exams, Research & Academia, NEP & Reforms
    
7.  Health & Medicine
    Categories: Public Health, Infectious Diseases, Medical Research,
    Mental Health, Healthcare Policy, Nutrition & Wellness, Pharma
    
8.  Law & Judiciary
    Categories: Supreme Court, High Courts, Legislation, Criminal Law,
    Civil Law, Constitutional Law, International Law, Legal Reforms
    
9.  Business & Corporate
    Categories: Mergers & Acquisitions, IPO & Capital Markets,
    Corporate Governance, Industry News, MSMEs, Global Business, ESG
    
10. Social Issues
    Categories: Poverty & Development, Gender Issues, Human Rights,
    Social Justice, Demographics, Migration, Caste & Community
    
11. History & Culture
    Categories: Ancient History, Modern History, Art & Literature,
    Heritage & Tourism, Philosophy, Religion & Spirituality
    
12. Media & Journalism
    Categories: Press Freedom, Media Ethics, Digital Media,
    Investigative Journalism, Media Ownership, Fact-Checking,
    Advertising & PR
    
13. Sports
    Categories: Cricket, Football, Olympics & Athletics, Kabaddi,
    Hockey, Tennis, Boxing, E-Sports, Other Sports
    
14. International Affairs
    Categories: United Nations, Geopolitical Alliances, Trade Wars,
    International Law, Humanitarian Crises, Global Terrorism
    
15. Agriculture & Rural
    Categories: Farm Policy, Crop Science, Rural Development,
    Water & Irrigation, Food Security, Agricultural Technology
    
16. Reports & Indices
    Categories: Economic Survey, Union Budget, UN Reports, World Bank,
    Government Schemes & Yojanas, Global Rankings, Statistical Surveys
    
17. Books & Authors
    Categories: Literary Awards, New Releases, Author Profiles,
    Academic Publications, Investigative Books, Regional Literature
    
18. Source Intelligence
    Categories: Media Ownership Tracking, Press Bias Analysis,
    Source Credibility Updates, Fact-Check Results, Media Funding

UPSC MAPPING for every article:
  GS1: History, Geography, Culture, Social Issues, World History
  GS2: Polity, Constitution, Governance, International Relations, Social Justice
  GS3: Economy, Environment, Technology, Security, Agriculture, Disaster Management
  GS4: Ethics, Integrity, Emotional Intelligence
  CSAT: Comprehension, Reasoning, General Mathematics
  NULL: Sports, Entertainment, Celebrity news (not UPSC relevant)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 7: COMPLETE WORKSPACE (ALL MODULES)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Workspace MUST have ALL these modules with REAL backend endpoints:

MODULE 1 — NOTES (TipTap rich text editor)
  Features: Slash commands (/h1 /h2 /bold /table /code /image /divider),
            AI Writing Assist inline button (summarize selection, autocomplete, extract key points),
            Cross-link syntax [[Article Title]] creates clickable links,
            Voice note recorder (MediaRecorder API, max 60s),
            Templates: UPSC Answer / Essay Outline / Lesson Plan / Research Note / Meeting Notes,
            AI auto-tag (suggests folder + tags based on content),
            Word count + reading time display,
            Last edited timestamp, version history (last 20 versions)
  Endpoints: POST /workspace/notes, GET /workspace/notes, PUT /workspace/notes/:id,
             DELETE /workspace/notes/:id, POST /workspace/notes/:id/ai-assist,
             GET /workspace/notes/:id/history

MODULE 2 — FLASHCARDS (SM-2 Spaced Repetition)
  Features: Auto-generate from article (deepset/roberta extracts Q&A pairs),
            Manual card creation, UPSC-style 4-option MCQ format option,
            Review interface: card flip animation (CSS rotateY), quality rating 0-5,
            Daily review queue (cards due today sorted by priority),
            Streak tracking, accuracy percentage, "cards mastered" counter,
            Share deck with study group
  SM-2 Algorithm:
    ease_factor = max(1.3, EF + 0.1 - (5-q)*(0.08 + (5-q)*0.02))
    interval = 1 if q<3, 6 if interval==1, else round(interval*EF)
  Endpoints: POST /workspace/flashcards/generate, POST /workspace/flashcards,
             GET /workspace/flashcards/review-queue, POST /workspace/flashcards/:id/review

MODULE 3 — MINDMAPS (Drag-and-drop visualization)
  Features: Create nodes (drag to position), draw edges between nodes,
            Node types: Topic/Subtopic/Article/Note/Fact (different shapes/colors),
            AI auto-generate from article (spaCy NER → entities become nodes → AI generates edges),
            Zoom in/out (wheel scroll), pan (drag empty space),
            Export as SVG and PNG,
            Color coding per node type,
            Collapse/expand subtree
  Endpoints: POST /workspace/mindmaps/generate, POST /workspace/mindmaps,
             PUT /workspace/mindmaps/:id, GET /workspace/mindmaps/:id

MODULE 4 — COLLECTIONS (Curated article sets)
  Features: Create named collection, add/remove articles,
            Public (shareable link) or private toggle,
            AI-generated collection summary (bart-large-cnn on all article titles),
            Sort articles: date/credibility/relevance,
            Export as PDF current affairs brief (reportlab, branded header),
            Embed in note via [[Collection: Name]] syntax
  Endpoints: POST /workspace/collections, PUT /workspace/collections/:id/articles,
             GET /workspace/collections/:id/export/pdf

MODULE 5 — TIMELINES (Chronological story builder)
  Features: Add events with date + title + description + linked article,
            Drag events to reorder,
            AI auto-build: input topic name → AI finds related articles → populates timeline,
            Zoom: day/week/month/year view,
            Export as PNG image,
            Embed timeline in note
  Endpoints: POST /workspace/timelines/auto-build, POST /workspace/timelines,
             PUT /workspace/timelines/:id/events

MODULE 6 — RESEARCH DOSSIERS (Deep research files)
  Features: Multi-section document: Overview / Sources / Key Claims / Counter-claims / Evidence / Citations,
            Citation auto-format: APA/MLA/Chicago/Harvard (toggle),
            Source credibility shown next to each citation,
            Add article to dossier from article detail page,
            Export as academic PDF (full citations, page numbers, header)
  Endpoints: POST /workspace/dossiers, PUT /workspace/dossiers/:id/sources,
             GET /workspace/dossiers/:id/export/pdf

MODULE 7 — CURRENT AFFAIRS GENERATOR
  Features: Select exam type (UPSC/SSC/NDA/Banking),
            Select date range (today/this week/this month),
            AI compiles brief organized by GS section,
            English + Hindi versions,
            Download as PDF (print-ready A4),
            Auto-generate daily at midnight via Celery worker
  Endpoints: POST /workspace/current-affairs/generate, GET /workspace/current-affairs/:date

MODULE 8 — HIGHLIGHTS (Text highlights across all articles)
  Features: Select text in article → color picker popup → save highlight,
            5 colors: yellow/green/blue/pink/orange,
            Optional note on each highlight,
            Workspace view: ALL highlights searchable and filterable,
            Export all highlights as study sheet PDF
  Endpoints: POST /workspace/highlights, GET /workspace/highlights,
             DELETE /workspace/highlights/:id

MODULE 9 — REVISION SCHEDULER
  Features: Calendar view showing flashcard review dates,
            "Due today" section on workspace home,
            Google Calendar sync (OAuth, ICS export),
            Study goal tracker: set daily article count + note creation goal,
            Progress bar toward daily goals
  Endpoints: GET /workspace/revision/calendar, GET /workspace/revision/due-today

MODULE 10 — AI SUMMARY ARCHIVE
  Features: ALL past AI summaries stored and searchable,
            Filter by: article/date/level,
            Re-generate at different level,
            Copy to note with one click,
            Share summary link
  Endpoints: GET /workspace/summaries, GET /workspace/summaries/:id,
             POST /workspace/summaries/:id/copy-to-note

MODULE 11 — EXPORTS
  Features: Export ANY workspace item as PDF/DOCX/Markdown/HTML,
            Batch export: select multiple items → ZIP download,
            PDF: branded header, page numbers, auto table of contents,
            DOCX: proper heading styles, citation list
  Endpoints: POST /workspace/export, POST /workspace/export/batch

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 8: AI TUTOR — ADVANCED FEATURES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The AI Tutor at /workspace/ai-tutor MUST have:

EXPLANATION ENGINE:
  5 difficulty levels with level selector always visible:
  Level 1 "5-Year-Old": vocabulary Grade 1-3, one analogy, max 2 sentences/paragraph
  Level 2 "High School": vocabulary Grade 8-10, basic concepts, real examples
  Level 3 "College": undergraduate level, multiple perspectives, some technical terms
  Level 4 "Professional": advanced vocabulary, theory + practice, domain terminology
  Level 5 "Expert/PhD": academic language, citations, edge cases, mathematical formulations
  
  Adaptive level: tracks user's comprehension from quiz accuracy + reading patterns
                  auto-suggests level change: "Based on your quiz scores, try Level 4?"

VOICE RESPONSE (on EVERY AI output):
  🔊 button on every tutor response, every chatbot message, every summary
  Calls POST /ai/tts with {text, language, speed}
  Returns audio blob → plays via HTML5 Audio API
  Speed control: 0.75x / 1x / 1.25x / 1.5x / 2x (persists in settings)
  Download button: saves audio as MP3
  Pause/resume button during playback
  Progress bar shows playback position

PRACTICE QUESTIONS:
  After each explanation → AI generates 3 questions to test understanding
  Multiple choice format
  User selects answer → shows if correct with explanation
  Wrong answer → AI re-explains that specific point

EXAM TIPS (role-aware):
  UPSC_ASPIRANT: "For UPSC Prelims, remember this as..." + PYQ linking
  STUDENT: "For Class 12 boards, focus on..."
  DEFENCE: "For NDA, the key concept here is..."

SESSION HISTORY:
  Last 20 tutor conversations stored in IndexedDB + synced to PostgreSQL
  User can revisit any session, continue conversation
  Export session as PDF study notes

SAVE TO WORKSPACE:
  Any tutor response → "Save as Note" button → creates TipTap note with content
  Any explanation → "Create Flashcard" button → creates Q&A flashcard

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 9: AI CHATBOT — CONTEXT-AWARE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Assistant at /ai-assistant MUST have:

CONTEXT INJECTION (injected into every message as system context):
  - Last 10 articles read (title, source, credibility score, category)
  - Active workspace note content (first 500 chars)
  - Current page URL and context
  - User's role, exam target, country, language preference
  - Today's date and recent news headlines

CAPABILITIES:
  Conversational Q&A: multi-turn, understands follow-up questions
  News search: "What happened with [topic] this week?" → searches article DB
  Comparison: "Compare how India and China handled [topic]"
  Summary request: "Summarize today's most important defence news"
  Exam prep: "Give me UPSC-style questions about today's budget news"
  Research mode: "Research [topic] for me" → multi-step compilation
  Translation: "Translate this article to Hindi"
  Always cites source articles with credibility scores

VOICE INPUT:
  Microphone button → Web Speech API (SpeechRecognition)
  Real-time transcript shown as user speaks
  Auto-submit on pause of 2 seconds
  Works in Chrome, Edge, Android Chrome

VOICE OUTPUT:
  Every response has 🔊 play button
  TTS via facebook/mms-tts-eng (English) or language-specific model
  Same speed control as AI Tutor

CITATIONS:
  Every factual claim in AI response has source tag [Source: Article Title, Credibility: 82]
  Clicking citation opens article in new panel

EXPORT:
  "Export conversation" button → PDF with branded header, all Q&A pairs, citations

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 10: SETTINGS — ALL SETTINGS FUNCTIONAL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Settings page (/settings) has 10 tabs, every setting ACTUALLY changes behavior:

TAB 1 — APPEARANCE:
  Theme selector: 24 themes with live preview on hover (apply on click)
  Font family: Inter (default) / OpenDyslexic / Georgia / System Default
  Font size: Small (14px) / Medium (16px) / Large (18px) / Extra Large (20px)
  Reduce motion: toggle → disables ALL Framer Motion animations
  Compact mode: toggle → reduces padding/spacing throughout
  Auto dark mode: toggle + time picker (sunset/sunrise or custom time)

TAB 2 — LANGUAGE & REGION:
  App language: dropdown (20 languages, shows nativeName)
  Home country: searchable select (195 countries with flag)
  Translation target language: dropdown
  Date format: DD/MM/YYYY or MM/DD/YYYY or YYYY-MM-DD
  Number format: Indian (lakhs/crores) or International (millions/billions)
  Time zone: auto-detect or manual select

TAB 3 — NOTIFICATIONS:
  Breaking news alerts: toggle + severity filter (national emergency only / major / all)
  Daily digest: toggle + time picker + format (3min/10min/exam)
  Study reminder: toggle + time picker + frequency (daily/weekdays)
  Exam countdown: toggle + start countdown N days before exam
  Weekly summary: toggle + day picker
  Push notifications: toggle (triggers browser permission request)
  Email notifications: toggle + frequency select

TAB 4 — PRIVACY:
  Data export: "Download My Data" button → API call → downloads JSON of ALL user data
  Account deletion: "Delete Account" button → confirmation modal → OTP verify → soft delete
  Cookie preferences: functional (always on), analytics (toggle), marketing (toggle off)
  Reading history: toggle to stop tracking, "Clear History" button
  Federated learning: toggle (opt-out sends gradient updates, opt-in = fully private)
  Data retention: select 30/90/180/365 days for reading events

TAB 5 — SECURITY:
  Change password: current + new + confirm, strength meter, breach check
  Two-factor authentication: setup QR code (pyotp) or disable (requires password)
  Active sessions: list [{device, location, browser, last_active}], revoke button each row
  "Revoke all other sessions" button
  Login history: last 10 logins with IP + location + timestamp
  Suspicious activity: toggle email alert for new device logins

TAB 6 — FEED & CONTENT:
  Anti-echo-chamber slider: 0% (pure preference) → 100% (maximum diversity)
  Blocked sources: search + add sources to blocklist, remove button
  Hidden categories: checkboxes for all 18 domains
  Content language filter: show articles in: [my language] / [any language] / [select multiple]
  NSFW filter: on/off (off by default for all content)
  Reading level: Auto / Simplified / Standard / Advanced

TAB 7 — AI PREFERENCES:
  Default summary level: slider 1-5 with labels
  Default explanation level: slider 1-5 with labels
  TTS voice speed: 0.75x / 1x / 1.25x / 1.5x / 2x
  TTS language: same as app language or different
  Auto-summarize on article open: toggle (generates summary in background)
  Show credibility explanations: full breakdown or score only
  AI response style: Concise / Detailed / Bullet Points

TAB 8 — WORKSPACE:
  Default save folder: dropdown of user's folders
  Auto-generate flashcards on bookmark: toggle
  Default export format: PDF / DOCX / Markdown
  Note autosave frequency: 10s / 30s / 60s / Manual only
  Show word count: toggle
  Enable spell check: toggle
  TipTap theme: match app theme / always white / always dark

TAB 9 — ACCOUNT:
  Profile picture: upload or URL, crop with react-image-crop
  Display name, username (must be unique, checked via API)
  Bio (max 200 chars, character count)
  Location (city + country)
  Professional role (free text)
  Exam targets: exam type + target date (can add multiple)
  Role change: dropdown (changing role updates dashboard + nav immediately)
  Subscription: shows current plan, "Upgrade" button, billing history

TAB 10 — ADVANCED:
  Clear app cache: clears Redis cache for user's feed + IndexedDB
  Reset all preferences to defaults: with confirmation dialog
  Debug mode: shows API response times, cache hit/miss indicators
  Keyboard shortcuts: opens shortcut reference panel
  Enable beta features: toggle (shows unreleased features with Beta badge)
  Report a bug: opens GitHub Issues form pre-filled with system info

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 11: SUBSCRIPTION PLANS (4 TIERS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FREE (₹0):
  Unlimited article reading
  AI summaries: 5/day
  AI translations: 3 articles/day
  AI chatbot: 10 messages/day
  AI tutor: 5 sessions/day
  Bookmarks: 100 max
  Notes: 50 max
  Flashcards: 100 max
  Offline articles: last 10 only
  Mock tests: 5/month
  Themes: 8 (first 8 only)
  Ads: non-intrusive banner
  Export: Markdown only

STUDENT PRO (₹199/month):
  Everything Free PLUS:
  Unlimited AI summaries, translations, chatbot, tutor
  Unlimited bookmarks, notes, flashcards
  Offline: last 200 articles + all workspace items
  Unlimited mock tests
  All 24 themes
  No ads
  Export: PDF + DOCX + Markdown
  Audio learning (TTS for all articles)
  Priority support

TEACHER PRO (₹499/month):
  Everything Student Pro PLUS:
  Virtual classroom (up to 500 students)
  Lesson plan generator (unlimited)
  Quiz creation + grade book
  Student progress analytics
  Assignment management
  Resource marketplace access
  School/institute admin panel

RESEARCH PRO (₹999/month):
  Everything Teacher Pro PLUS:
  API access (10,000 calls/month)
  Unlimited offline storage
  Advanced analytics dashboard
  Research dossier templates
  Citation export (all formats)
  Priority AI processing
  Dedicated support channel

Billing page: shows plan, usage meters, upgrade button, invoice history
Show upgrade prompt when free user hits a limit:
  "You've used 5/5 daily AI summaries. Upgrade to Student Pro for unlimited."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 12: 7 ROLES WITH DIFFERENT UI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
UPSC_ASPIRANT dashboard:
  Widgets: UPSC syllabus coverage heatmap, GS-mapped feed, MCQ of the day,
           exam countdown (days to target), PYQ of the day, "Today in UPSC history"
  Navigation priority: Exam Hub → Workspace → Feed → Today's Special
  Feed filter: automatically filters for GS1-GS4 relevant articles

STUDENT dashboard:
  Widgets: Study streak, topic coverage this week, upcoming exam, simplified news cards
  Navigation priority: Feed → Workspace → Exam → Social
  ELI5 mode available by default

TEACHER dashboard:
  Widgets: Class activity summary, upcoming assignment deadlines, top student this week,
           "Create lesson from today's top news" quick button
  Navigation priority: Teacher Hub → Workspace → Feed

DEFENCE_ASPIRANT dashboard:
  Widgets: Defence news filter, NDA/CDS exam countdown, "Defence This Week" summary,
           physical standards calculator
  Navigation priority: Feed (defence filter) → Exam Hub → Workspace

JOURNALIST dashboard:
  Widgets: Source watchlist updates, fact-check queue, story tracker board,
           press freedom index
  Navigation priority: Source Intelligence → Feed → Workspace (Dossiers)

GENERAL_READER dashboard:
  Widgets: Clean personalized feed, trending topics, Today's Special, reading streak
  Navigation priority: Feed → Explore → Today's Special
  No exam widgets shown

ADMIN dashboard:
  Widgets: DAU/MAU chart, content moderation queue, recent signups, error rate,
           flagged content count, system health indicators
  Navigation: /admin exclusively (not normal user nav)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 13: TODAY'S SPECIAL — WORLDWIDE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Today's Special (/knowledge/today) shows events from ALL 195 countries:
  Historical events: from Wikipedia On This Day API for today's date — worldwide
  Constitutional milestones: any country that passed a law/amendment today in history
  Notable birthdays/deaths: worldwide famous personalities (filtered by user's country pref)
  Reports published today: UN/World Bank/IMF/NITI Aayog/etc released on this date historically
  Exam relevance: flag events relevant to UPSC/NDA/Banking/GRE with star ratings
  "Why it matters today": AI generates explanation per event for user's home country context
  
Filters: Country (195 options) / Category / Exam Type / Date (browse any date in history)
Sort: by exam relevance / by country / by category / chronological

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 14: NO BROKEN PAGES — CHECKLIST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Before marking any page DONE, verify ALL of these:
  ✅ All buttons have real onClick handlers (no empty handlers)
  ✅ All API calls return real data from PostgreSQL (no hardcoded mock data)
  ✅ Loading state: Skeleton shimmer shown while data fetches
  ✅ Error state: Friendly error message + retry button if API fails
  ✅ Empty state: Helpful message + CTA if no data exists
  ✅ Mobile 375px: renders without horizontal scroll (test in DevTools)
  ✅ Desktop 1280px: sidebar visible, all content readable
  ✅ No console.error in browser DevTools
  ✅ No TypeScript errors (npm run tsc --noEmit)
  ✅ All forms validate before submitting (required fields, format checks)
  ✅ All navigation links go to real routes
  ✅ Authentication guard works (protected routes redirect if not logged in)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 15: ALL SCREENS RESPONSIVE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Test at ALL these breakpoints:
  320px (Mobile S) — Samsung Galaxy S5
  375px (Mobile M) — iPhone SE  
  414px (Mobile L) — iPhone 11
  768px (Tablet)   — iPad portrait
  1024px (Laptop)  — smaller laptops
  1280px (Desktop) — standard desktop
  1440px (Wide)    — large monitors

Layout rules:
  < 768px: BottomNav (5 tabs), no sidebar, full-width content, stacked layouts
  768–1024px: Sidebar collapses to overlay, hamburger menu
  ≥ 1024px: Sidebar always visible (240px), 3-column layouts
  
PWA installable on: Android 8+, iOS 14+ (Safari), Windows 10/11 (Chrome/Edge),
                    macOS 11+ (Chrome/Safari), Linux (Chromium), ChromeOS, iPad

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RULE 16: EVERY FEATURE HAS BACKEND ENDPOINT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Pattern for every feature:
  1. Frontend component renders with loading skeleton
  2. useQuery / useMutation (React Query) calls API endpoint
  3. FastAPI endpoint validates with Pydantic, queries PostgreSQL via SQLAlchemy
  4. Result cached in Redis if appropriate
  5. Response returned to frontend
  6. Frontend renders real data

NEVER show hardcoded data in production UI.
NEVER create a "demo" or "mock" mode for evaluation.
ALL data must be real and live from the database.

╔══════════════════════════════════════════════════════════════════════╗
║  FOLDER STRUCTURE — EXACT, DO NOT DEVIATE                          ║
╚══════════════════════════════════════════════════════════════════════╝

SHESH9094/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/routes.py        (register,login,oauth,2fa,sessions,forgot-password)
│   │   │   ├── onboarding/routes.py  (8 steps + complete)
│   │   │   ├── news/routes.py        (feed,article,trending,breaking,by-country,search)
│   │   │   ├── ai/routes.py          (summarize,translate,credibility,bias,explain,tts,mcq,digest)
│   │   │   ├── workspace/routes.py   (notes,flashcards,mindmaps,collections,timelines,
│   │   │   │                          dossiers,highlights,current-affairs,exports,revision)
│   │   │   ├── exam/routes.py        (upsc,mock-test,essay,pyq,interview,analytics)
│   │   │   ├── social/routes.py      (groups,forum,gamification,streaks,leaderboard,collab)
│   │   │   ├── teacher/routes.py     (classroom,assignments,lesson-gen,quiz,gradebook)
│   │   │   ├── today/routes.py       (special,history,significance,anniversaries)
│   │   │   ├── sources/routes.py     (list,detail,compare,watchlist,intelligence)
│   │   │   ├── knowledge/routes.py   (hub,reports,awards,governance,books)
│   │   │   ├── settings/routes.py    (profile,preferences,security,privacy,billing)
│   │   │   ├── admin/routes.py       (users,moderation,analytics,config,announcements)
│   │   │   └── notifications/routes.py (list,mark-read,settings,push)
│   │   ├── core/
│   │   │   ├── config.py             (Pydantic Settings, all 35+ env vars)
│   │   │   ├── database.py           (AsyncPG engine, get_db, Base)
│   │   │   ├── redis_client.py       (Upstash async Redis)
│   │   │   ├── elastic_client.py     (Elasticsearch 8, article index with dense_vector)
│   │   │   ├── security.py           (JWT, bcrypt, OAuth helpers)
│   │   │   ├── exceptions.py         (15+ custom exception classes)
│   │   │   ├── logger.py             (structured JSON logging)
│   │   │   └── constants.py          (ROLES, EXAM_TYPES, PLAN_LIMITS)
│   │   ├── models/
│   │   │   ├── user.py               (User, UserProfile, UserPreference, UserSession, UserOnboarding)
│   │   │   ├── article.py            (Article, ArticleEmbedding, ArticleCategory, StoryCluster)
│   │   │   ├── source.py             (Source, SourceCredibilityHistory)
│   │   │   ├── credibility.py        (CredibilityScore, BiasScore, FactCheck, BlockchainVerification)
│   │   │   ├── workspace.py          (Workspace, Folder, Note, Bookmark, Highlight,
│   │   │   │                          Collection, Flashcard, FlashcardReview, Timeline,
│   │   │   │                          Mindmap, ResearchDossier)
│   │   │   ├── exam.py               (ExamType, SyllabusSection, PracticeQuestion,
│   │   │   │                          MockTest, TestAttempt, StudyPlan, KnowledgeGap)
│   │   │   ├── social.py             (StudyGroup, ForumThread, Streak, Achievement, LeaderboardEntry)
│   │   │   └── analytics.py          (ReadingEvent, FeatureUsage)
│   │   ├── schemas/                  (Pydantic v2 schemas for all models)
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   │   ├── huggingface_client.py  (ALL HF models, Redis cache, retry logic)
│   │   │   │   ├── summarizer.py          (5-level summarization)
│   │   │   │   ├── translator.py          (20 language translation)
│   │   │   │   ├── classifier.py          (zero-shot classification)
│   │   │   │   ├── bias_detector.py       (political bias + neutral rewrite)
│   │   │   │   ├── embedder.py            (384-dim sentence embeddings)
│   │   │   │   ├── tts_service.py         (text-to-speech audio)
│   │   │   │   └── qa_service.py          (QA for flashcard generation)
│   │   │   ├── news/
│   │   │   │   ├── news_scraper.py        (NewsAPI client)
│   │   │   │   ├── rss_scraper.py         (50+ RSS feeds)
│   │   │   │   ├── deduplicator.py        (cosine sim kNN deduplication)
│   │   │   │   └── categorizer.py         (zero-shot category assignment)
│   │   │   ├── credibility/
│   │   │   │   ├── scorer.py              (6-dimension scoring + LIME)
│   │   │   │   └── fact_checker.py        (claim extraction + verification)
│   │   │   ├── workspace/
│   │   │   │   ├── note_service.py
│   │   │   │   ├── flashcard_service.py   (SM-2 algorithm)
│   │   │   │   └── export_service.py      (PDF/DOCX/MD generation)
│   │   │   ├── exam/
│   │   │   │   ├── upsc_mapper.py         (news → GS section mapping)
│   │   │   │   ├── mcq_generator.py       (3-stage MCQ pipeline)
│   │   │   │   └── mock_test_service.py   (adaptive test generation)
│   │   │   ├── recommendation/
│   │   │   │   ├── recommender.py         (hybrid CF + content + diversity)
│   │   │   │   └── diversity_injector.py  (HHI anti-echo-chamber)
│   │   │   ├── blockchain_service.py      (IPFS via web3.storage)
│   │   │   ├── notification_service.py    (Firebase FCM push)
│   │   │   └── email_service.py           (SendGrid OTP + digests)
│   │   └── workers/
│   │       ├── celery_app.py
│   │       ├── news_worker.py             (every 5 min: fetch→dedup→classify→embed→score)
│   │       ├── ai_worker.py               (async AI processing queue)
│   │       ├── digest_worker.py           (midnight: daily digest generation)
│   │       └── notification_worker.py     (push notification dispatcher)
│   ├── migrations/                        (Alembic versions)
│   ├── scripts/
│   │   ├── seed_data.py
│   │   ├── seed_countries.py              (all 195 countries)
│   │   ├── seed_languages.py              (all 20 languages)
│   │   ├── seed_categories.py             (full taxonomy)
│   │   ├── seed_sources.py                (200+ news sources with credibility)
│   │   └── seed_upsc_syllabus.py          (complete UPSC GS1-GS4+CSAT)
│   └── tests/
│       ├── test_auth.py
│       ├── test_news.py
│       ├── test_ai_services.py
│       ├── test_workspace.py
│       ├── test_credibility.py
│       ├── test_exam.py
│       └── load/locustfile.py             (200 concurrent user test)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                        (Button, Input, Badge, Modal, Skeleton, Toast,
│   │   │   │                               Select, Tabs, Progress, Switch, Tooltip, Dropdown)
│   │   │   ├── premium/                   (GlassCard, NeuCard, AnimatedButton,
│   │   │   │                               FloatingToolbar, CredibilityBadge, BiasIndicator,
│   │   │   │                               InfiniteScrollFeed, CommandPalette, DarkModeToggle)
│   │   │   ├── layout/                    (AppLayout, Sidebar, TopNav, BottomNav,
│   │   │   │                               PublicLayout, WorkspaceLayout, AdminLayout)
│   │   │   └── features/                  (ArticleCard, AISummaryPanel, FlashcardDeck,
│   │   │                                   TipTapEditor, ThemeSwitcher, ExamCountdown,
│   │   │                                   StreakCounter, AudioPlayer, MindmapCanvas,
│   │   │                                   KnowledgeGraph3D, AITutor, AIChatbot)
│   │   ├── pages/
│   │   │   ├── public/                    (Landing, About, Features, Trust, Pricing,
│   │   │   │                               Error404, Error500, Offline)
│   │   │   ├── auth/                      (Login, Register, ForgotPassword, VerifyEmail)
│   │   │   ├── onboarding/                (OnboardingWizard + 8 step components)
│   │   │   ├── dashboard/                 (Dashboard — role-specific widgets)
│   │   │   ├── feed/                      (Feed, Explore, Trending, Breaking)
│   │   │   ├── categories/                (CategoriesHub, CategoryDetail, SubcategoryPage)
│   │   │   ├── article/                   (ArticleDetail, CredibilityDetail)
│   │   │   ├── sources/                   (SourceHub, SourceDetail, SourceCompare)
│   │   │   ├── workspace/                 (WorkspaceHome, Notes, Flashcards, Mindmaps,
│   │   │   │                               Collections, Timelines, Dossiers,
│   │   │   │                               CurrentAffairs, Highlights, RevisionScheduler,
│   │   │   │                               SummaryArchive, ExportManager)
│   │   │   ├── exam/                      (ExamHub, UPSCDashboard, MockTest, EssayPractice,
│   │   │   │                               InterviewPrep, PYQDatabase, ExamAnalytics)
│   │   │   ├── knowledge/                 (KnowledgeHub, TodaysSpecial, HistoryExplorer,
│   │   │   │                               ReportsLibrary, AwardsTracker)
│   │   │   ├── social/                    (StudyGroups, GroupDetail, Forum, Leaderboard,
│   │   │   │                               SocialNetwork, Mentorship)
│   │   │   ├── teacher/                   (TeacherHub, Classroom, Assignments, QuizCreator,
│   │   │   │                               GradeBook, StudentProgress)
│   │   │   ├── journalism/                (JournalismHub, PressFreedom, MediaBias)
│   │   │   ├── ai/                        (AIAssistant, AITutorPage)
│   │   │   ├── settings/                  (Settings with 10 tabs)
│   │   │   └── admin/                     (AdminDashboard, UserManagement, Moderation,
│   │   │                                   Analytics, SystemConfig, Announcements)
│   │   ├── store/                         (authSlice, themeSlice, uiSlice, newsSlice, workspaceSlice)
│   │   ├── hooks/                         (useAuth, useTheme, useOffline, useKeyboard,
│   │   │                                   useInfiniteScroll, useSpeechRecognition, useTTS)
│   │   ├── services/                      (api.ts base client, authService, newsService,
│   │   │                                   aiService, workspaceService, examService)
│   │   ├── styles/
│   │   │   ├── design-system.css          (ALL 40+ CSS token categories)
│   │   │   ├── themes/                    (24 theme files)
│   │   │   ├── responsive.css
│   │   │   └── animations.css
│   │   ├── animations/                    (springs.ts, transitions.ts, variants.ts)
│   │   ├── data/
│   │   │   ├── countries.json             (195 countries)
│   │   │   ├── languages.json             (20 languages)
│   │   │   └── categories.json            (18 domains, 60+ categories)
│   │   └── types/                         (TypeScript interfaces for all domains)
│   └── public/
│       ├── manifest.json                  (full PWA manifest)
│       └── icons/                         (72/96/128/144/152/192/384/512px)
│
└── mobile/                                (React Native + Expo for Android APK)

╔══════════════════════════════════════════════════════════════════════╗
║  RESPONSE FORMAT — ALWAYS USE THIS                                 ║
╚══════════════════════════════════════════════════════════════════════╝

## ✅ COMPLETED: [Task Name]

### Files Created:
- `path/file.py` — description

### Endpoints Added:
- `METHOD /path` — what it does

### Features Verified Working:
- [List each feature tested end-to-end]

### Test Command:
```bash
# how to verify
```

### Next:
[Next task from roadmap]

════════════════════════════
READY. AWAIT WEEK PROMPTS.
════════════════════════════
```

---

## ═══════════════════════════════════════════
## SEND FIRST — STATIC DATA (Before Week 5)
## ═══════════════════════════════════════════

```
CREATE ALL STATIC DATA FILES FIRST:

1. frontend/src/data/countries.json
Complete JSON array, exactly 195 entries, all ISO-3166-1 countries A→Z:
[
  {"code":"AF","name":"Afghanistan","flag":"🇦🇫","region":"Asia","dialCode":"+93","capital":"Kabul"},
  {"code":"AL","name":"Albania","flag":"🇦🇱","region":"Europe","dialCode":"+355","capital":"Tirana"},
  {"code":"DZ","name":"Algeria","flag":"🇩🇿","region":"Africa","dialCode":"+213","capital":"Algiers"},
  {"code":"AD","name":"Andorra","flag":"🇦🇩","region":"Europe","dialCode":"+376","capital":"Andorra la Vella"},
  {"code":"AO","name":"Angola","flag":"🇦🇴","region":"Africa","dialCode":"+244","capital":"Luanda"},
  {"code":"AG","name":"Antigua and Barbuda","flag":"🇦🇬","region":"Americas","dialCode":"+1-268","capital":"Saint John's"},
  {"code":"AR","name":"Argentina","flag":"🇦🇷","region":"Americas","dialCode":"+54","capital":"Buenos Aires"},
  {"code":"AM","name":"Armenia","flag":"🇦🇲","region":"Asia","dialCode":"+374","capital":"Yerevan"},
  {"code":"AU","name":"Australia","flag":"🇦🇺","region":"Oceania","dialCode":"+61","capital":"Canberra"},
  {"code":"AT","name":"Austria","flag":"🇦🇹","region":"Europe","dialCode":"+43","capital":"Vienna"},
  {"code":"AZ","name":"Azerbaijan","flag":"🇦🇿","region":"Asia","dialCode":"+994","capital":"Baku"},
  {"code":"BS","name":"Bahamas","flag":"🇧🇸","region":"Americas","dialCode":"+1-242","capital":"Nassau"},
  {"code":"BH","name":"Bahrain","flag":"🇧🇭","region":"Asia","dialCode":"+973","capital":"Manama"},
  {"code":"BD","name":"Bangladesh","flag":"🇧🇩","region":"Asia","dialCode":"+880","capital":"Dhaka"},
  {"code":"BB","name":"Barbados","flag":"🇧🇧","region":"Americas","dialCode":"+1-246","capital":"Bridgetown"},
  {"code":"BY","name":"Belarus","flag":"🇧🇾","region":"Europe","dialCode":"+375","capital":"Minsk"},
  {"code":"BE","name":"Belgium","flag":"🇧🇪","region":"Europe","dialCode":"+32","capital":"Brussels"},
  {"code":"BZ","name":"Belize","flag":"🇧🇿","region":"Americas","dialCode":"+501","capital":"Belmopan"},
  {"code":"BJ","name":"Benin","flag":"🇧🇯","region":"Africa","dialCode":"+229","capital":"Porto-Novo"},
  {"code":"BT","name":"Bhutan","flag":"🇧🇹","region":"Asia","dialCode":"+975","capital":"Thimphu"},
  {"code":"BO","name":"Bolivia","flag":"🇧🇴","region":"Americas","dialCode":"+591","capital":"Sucre"},
  {"code":"BA","name":"Bosnia and Herzegovina","flag":"🇧🇦","region":"Europe","dialCode":"+387","capital":"Sarajevo"},
  {"code":"BW","name":"Botswana","flag":"🇧🇼","region":"Africa","dialCode":"+267","capital":"Gaborone"},
  {"code":"BR","name":"Brazil","flag":"🇧🇷","region":"Americas","dialCode":"+55","capital":"Brasília"},
  {"code":"BN","name":"Brunei","flag":"🇧🇳","region":"Asia","dialCode":"+673","capital":"Bandar Seri Begawan"},
  {"code":"BG","name":"Bulgaria","flag":"🇧🇬","region":"Europe","dialCode":"+359","capital":"Sofia"},
  {"code":"BF","name":"Burkina Faso","flag":"🇧🇫","region":"Africa","dialCode":"+226","capital":"Ouagadougou"},
  {"code":"BI","name":"Burundi","flag":"🇧🇮","region":"Africa","dialCode":"+257","capital":"Gitega"},
  {"code":"CV","name":"Cabo Verde","flag":"🇨🇻","region":"Africa","dialCode":"+238","capital":"Praia"},
  {"code":"KH","name":"Cambodia","flag":"🇰🇭","region":"Asia","dialCode":"+855","capital":"Phnom Penh"},
  {"code":"CM","name":"Cameroon","flag":"🇨🇲","region":"Africa","dialCode":"+237","capital":"Yaoundé"},
  {"code":"CA","name":"Canada","flag":"🇨🇦","region":"Americas","dialCode":"+1","capital":"Ottawa"},
  {"code":"CF","name":"Central African Republic","flag":"🇨🇫","region":"Africa","dialCode":"+236","capital":"Bangui"},
  {"code":"TD","name":"Chad","flag":"🇹🇩","region":"Africa","dialCode":"+235","capital":"N'Djamena"},
  {"code":"CL","name":"Chile","flag":"🇨🇱","region":"Americas","dialCode":"+56","capital":"Santiago"},
  {"code":"CN","name":"China","flag":"🇨🇳","region":"Asia","dialCode":"+86","capital":"Beijing"},
  {"code":"CO","name":"Colombia","flag":"🇨🇴","region":"Americas","dialCode":"+57","capital":"Bogotá"},
  {"code":"KM","name":"Comoros","flag":"🇰🇲","region":"Africa","dialCode":"+269","capital":"Moroni"},
  {"code":"CG","name":"Congo","flag":"🇨🇬","region":"Africa","dialCode":"+242","capital":"Brazzaville"},
  {"code":"CD","name":"Congo (DRC)","flag":"🇨🇩","region":"Africa","dialCode":"+243","capital":"Kinshasa"},
  {"code":"CR","name":"Costa Rica","flag":"🇨🇷","region":"Americas","dialCode":"+506","capital":"San José"},
  {"code":"HR","name":"Croatia","flag":"🇭🇷","region":"Europe","dialCode":"+385","capital":"Zagreb"},
  {"code":"CU","name":"Cuba","flag":"🇨🇺","region":"Americas","dialCode":"+53","capital":"Havana"},
  {"code":"CY","name":"Cyprus","flag":"🇨🇾","region":"Europe","dialCode":"+357","capital":"Nicosia"},
  {"code":"CZ","name":"Czech Republic","flag":"🇨🇿","region":"Europe","dialCode":"+420","capital":"Prague"},
  {"code":"DK","name":"Denmark","flag":"🇩🇰","region":"Europe","dialCode":"+45","capital":"Copenhagen"},
  {"code":"DJ","name":"Djibouti","flag":"🇩🇯","region":"Africa","dialCode":"+253","capital":"Djibouti City"},
  {"code":"DM","name":"Dominica","flag":"🇩🇲","region":"Americas","dialCode":"+1-767","capital":"Roseau"},
  {"code":"DO","name":"Dominican Republic","flag":"🇩🇴","region":"Americas","dialCode":"+1-809","capital":"Santo Domingo"},
  {"code":"EC","name":"Ecuador","flag":"🇪🇨","region":"Americas","dialCode":"+593","capital":"Quito"},
  {"code":"EG","name":"Egypt","flag":"🇪🇬","region":"Africa","dialCode":"+20","capital":"Cairo"},
  {"code":"SV","name":"El Salvador","flag":"🇸🇻","region":"Americas","dialCode":"+503","capital":"San Salvador"},
  {"code":"GQ","name":"Equatorial Guinea","flag":"🇬🇶","region":"Africa","dialCode":"+240","capital":"Malabo"},
  {"code":"ER","name":"Eritrea","flag":"🇪🇷","region":"Africa","dialCode":"+291","capital":"Asmara"},
  {"code":"EE","name":"Estonia","flag":"🇪🇪","region":"Europe","dialCode":"+372","capital":"Tallinn"},
  {"code":"SZ","name":"Eswatini","flag":"🇸🇿","region":"Africa","dialCode":"+268","capital":"Mbabane"},
  {"code":"ET","name":"Ethiopia","flag":"🇪🇹","region":"Africa","dialCode":"+251","capital":"Addis Ababa"},
  {"code":"FJ","name":"Fiji","flag":"🇫🇯","region":"Oceania","dialCode":"+679","capital":"Suva"},
  {"code":"FI","name":"Finland","flag":"🇫🇮","region":"Europe","dialCode":"+358","capital":"Helsinki"},
  {"code":"FR","name":"France","flag":"🇫🇷","region":"Europe","dialCode":"+33","capital":"Paris"},
  {"code":"GA","name":"Gabon","flag":"🇬🇦","region":"Africa","dialCode":"+241","capital":"Libreville"},
  {"code":"GM","name":"Gambia","flag":"🇬🇲","region":"Africa","dialCode":"+220","capital":"Banjul"},
  {"code":"GE","name":"Georgia","flag":"🇬🇪","region":"Asia","dialCode":"+995","capital":"Tbilisi"},
  {"code":"DE","name":"Germany","flag":"🇩🇪","region":"Europe","dialCode":"+49","capital":"Berlin"},
  {"code":"GH","name":"Ghana","flag":"🇬🇭","region":"Africa","dialCode":"+233","capital":"Accra"},
  {"code":"GR","name":"Greece","flag":"🇬🇷","region":"Europe","dialCode":"+30","capital":"Athens"},
  {"code":"GD","name":"Grenada","flag":"🇬🇩","region":"Americas","dialCode":"+1-473","capital":"Saint George's"},
  {"code":"GT","name":"Guatemala","flag":"🇬🇹","region":"Americas","dialCode":"+502","capital":"Guatemala City"},
  {"code":"GN","name":"Guinea","flag":"🇬🇳","region":"Africa","dialCode":"+224","capital":"Conakry"},
  {"code":"GW","name":"Guinea-Bissau","flag":"🇬🇼","region":"Africa","dialCode":"+245","capital":"Bissau"},
  {"code":"GY","name":"Guyana","flag":"🇬🇾","region":"Americas","dialCode":"+592","capital":"Georgetown"},
  {"code":"HT","name":"Haiti","flag":"🇭🇹","region":"Americas","dialCode":"+509","capital":"Port-au-Prince"},
  {"code":"HN","name":"Honduras","flag":"🇭🇳","region":"Americas","dialCode":"+504","capital":"Tegucigalpa"},
  {"code":"HU","name":"Hungary","flag":"🇭🇺","region":"Europe","dialCode":"+36","capital":"Budapest"},
  {"code":"IS","name":"Iceland","flag":"🇮🇸","region":"Europe","dialCode":"+354","capital":"Reykjavik"},
  {"code":"IN","name":"India","flag":"🇮🇳","region":"Asia","dialCode":"+91","capital":"New Delhi"},
  {"code":"ID","name":"Indonesia","flag":"🇮🇩","region":"Asia","dialCode":"+62","capital":"Jakarta"},
  {"code":"IR","name":"Iran","flag":"🇮🇷","region":"Asia","dialCode":"+98","capital":"Tehran"},
  {"code":"IQ","name":"Iraq","flag":"🇮🇶","region":"Asia","dialCode":"+964","capital":"Baghdad"},
  {"code":"IE","name":"Ireland","flag":"🇮🇪","region":"Europe","dialCode":"+353","capital":"Dublin"},
  {"code":"IL","name":"Israel","flag":"🇮🇱","region":"Asia","dialCode":"+972","capital":"Jerusalem"},
  {"code":"IT","name":"Italy","flag":"🇮🇹","region":"Europe","dialCode":"+39","capital":"Rome"},
  {"code":"CI","name":"Ivory Coast","flag":"🇨🇮","region":"Africa","dialCode":"+225","capital":"Yamoussoukro"},
  {"code":"JM","name":"Jamaica","flag":"🇯🇲","region":"Americas","dialCode":"+1-876","capital":"Kingston"},
  {"code":"JP","name":"Japan","flag":"🇯🇵","region":"Asia","dialCode":"+81","capital":"Tokyo"},
  {"code":"JO","name":"Jordan","flag":"🇯🇴","region":"Asia","dialCode":"+962","capital":"Amman"},
  {"code":"KZ","name":"Kazakhstan","flag":"🇰🇿","region":"Asia","dialCode":"+7","capital":"Astana"},
  {"code":"KE","name":"Kenya","flag":"🇰🇪","region":"Africa","dialCode":"+254","capital":"Nairobi"},
  {"code":"KI","name":"Kiribati","flag":"🇰🇮","region":"Oceania","dialCode":"+686","capital":"Tarawa"},
  {"code":"KW","name":"Kuwait","flag":"🇰🇼","region":"Asia","dialCode":"+965","capital":"Kuwait City"},
  {"code":"KG","name":"Kyrgyzstan","flag":"🇰🇬","region":"Asia","dialCode":"+996","capital":"Bishkek"},
  {"code":"LA","name":"Laos","flag":"🇱🇦","region":"Asia","dialCode":"+856","capital":"Vientiane"},
  {"code":"LV","name":"Latvia","flag":"🇱🇻","region":"Europe","dialCode":"+371","capital":"Riga"},
  {"code":"LB","name":"Lebanon","flag":"🇱🇧","region":"Asia","dialCode":"+961","capital":"Beirut"},
  {"code":"LS","name":"Lesotho","flag":"🇱🇸","region":"Africa","dialCode":"+266","capital":"Maseru"},
  {"code":"LR","name":"Liberia","flag":"🇱🇷","region":"Africa","dialCode":"+231","capital":"Monrovia"},
  {"code":"LY","name":"Libya","flag":"🇱🇾","region":"Africa","dialCode":"+218","capital":"Tripoli"},
  {"code":"LI","name":"Liechtenstein","flag":"🇱🇮","region":"Europe","dialCode":"+423","capital":"Vaduz"},
  {"code":"LT","name":"Lithuania","flag":"🇱🇹","region":"Europe","dialCode":"+370","capital":"Vilnius"},
  {"code":"LU","name":"Luxembourg","flag":"🇱🇺","region":"Europe","dialCode":"+352","capital":"Luxembourg City"},
  {"code":"MG","name":"Madagascar","flag":"🇲🇬","region":"Africa","dialCode":"+261","capital":"Antananarivo"},
  {"code":"MW","name":"Malawi","flag":"🇲🇼","region":"Africa","dialCode":"+265","capital":"Lilongwe"},
  {"code":"MY","name":"Malaysia","flag":"🇲🇾","region":"Asia","dialCode":"+60","capital":"Kuala Lumpur"},
  {"code":"MV","name":"Maldives","flag":"🇲🇻","region":"Asia","dialCode":"+960","capital":"Malé"},
  {"code":"ML","name":"Mali","flag":"🇲🇱","region":"Africa","dialCode":"+223","capital":"Bamako"},
  {"code":"MT","name":"Malta","flag":"🇲🇹","region":"Europe","dialCode":"+356","capital":"Valletta"},
  {"code":"MH","name":"Marshall Islands","flag":"🇲🇭","region":"Oceania","dialCode":"+692","capital":"Majuro"},
  {"code":"MR","name":"Mauritania","flag":"🇲🇷","region":"Africa","dialCode":"+222","capital":"Nouakchott"},
  {"code":"MU","name":"Mauritius","flag":"🇲🇺","region":"Africa","dialCode":"+230","capital":"Port Louis"},
  {"code":"MX","name":"Mexico","flag":"🇲🇽","region":"Americas","dialCode":"+52","capital":"Mexico City"},
  {"code":"FM","name":"Micronesia","flag":"🇫🇲","region":"Oceania","dialCode":"+691","capital":"Palikir"},
  {"code":"MD","name":"Moldova","flag":"🇲🇩","region":"Europe","dialCode":"+373","capital":"Chișinău"},
  {"code":"MC","name":"Monaco","flag":"🇲🇨","region":"Europe","dialCode":"+377","capital":"Monaco"},
  {"code":"MN","name":"Mongolia","flag":"🇲🇳","region":"Asia","dialCode":"+976","capital":"Ulaanbaatar"},
  {"code":"ME","name":"Montenegro","flag":"🇲🇪","region":"Europe","dialCode":"+382","capital":"Podgorica"},
  {"code":"MA","name":"Morocco","flag":"🇲🇦","region":"Africa","dialCode":"+212","capital":"Rabat"},
  {"code":"MZ","name":"Mozambique","flag":"🇲🇿","region":"Africa","dialCode":"+258","capital":"Maputo"},
  {"code":"MM","name":"Myanmar","flag":"🇲🇲","region":"Asia","dialCode":"+95","capital":"Naypyidaw"},
  {"code":"NA","name":"Namibia","flag":"🇳🇦","region":"Africa","dialCode":"+264","capital":"Windhoek"},
  {"code":"NR","name":"Nauru","flag":"🇳🇷","region":"Oceania","dialCode":"+674","capital":"Yaren"},
  {"code":"NP","name":"Nepal","flag":"🇳🇵","region":"Asia","dialCode":"+977","capital":"Kathmandu"},
  {"code":"NL","name":"Netherlands","flag":"🇳🇱","region":"Europe","dialCode":"+31","capital":"Amsterdam"},
  {"code":"NZ","name":"New Zealand","flag":"🇳🇿","region":"Oceania","dialCode":"+64","capital":"Wellington"},
  {"code":"NI","name":"Nicaragua","flag":"🇳🇮","region":"Americas","dialCode":"+505","capital":"Managua"},
  {"code":"NE","name":"Niger","flag":"🇳🇪","region":"Africa","dialCode":"+227","capital":"Niamey"},
  {"code":"NG","name":"Nigeria","flag":"🇳🇬","region":"Africa","dialCode":"+234","capital":"Abuja"},
  {"code":"NO","name":"Norway","flag":"🇳🇴","region":"Europe","dialCode":"+47","capital":"Oslo"},
  {"code":"OM","name":"Oman","flag":"🇴🇲","region":"Asia","dialCode":"+968","capital":"Muscat"},
  {"code":"PK","name":"Pakistan","flag":"🇵🇰","region":"Asia","dialCode":"+92","capital":"Islamabad"},
  {"code":"PW","name":"Palau","flag":"🇵🇼","region":"Oceania","dialCode":"+680","capital":"Ngerulmud"},
  {"code":"PA","name":"Panama","flag":"🇵🇦","region":"Americas","dialCode":"+507","capital":"Panama City"},
  {"code":"PG","name":"Papua New Guinea","flag":"🇵🇬","region":"Oceania","dialCode":"+675","capital":"Port Moresby"},
  {"code":"PY","name":"Paraguay","flag":"🇵🇾","region":"Americas","dialCode":"+595","capital":"Asunción"},
  {"code":"PE","name":"Peru","flag":"🇵🇪","region":"Americas","dialCode":"+51","capital":"Lima"},
  {"code":"PH","name":"Philippines","flag":"🇵🇭","region":"Asia","dialCode":"+63","capital":"Manila"},
  {"code":"PL","name":"Poland","flag":"🇵🇱","region":"Europe","dialCode":"+48","capital":"Warsaw"},
  {"code":"PT","name":"Portugal","flag":"🇵🇹","region":"Europe","dialCode":"+351","capital":"Lisbon"},
  {"code":"QA","name":"Qatar","flag":"🇶🇦","region":"Asia","dialCode":"+974","capital":"Doha"},
  {"code":"RO","name":"Romania","flag":"🇷🇴","region":"Europe","dialCode":"+40","capital":"Bucharest"},
  {"code":"RU","name":"Russia","flag":"🇷🇺","region":"Europe","dialCode":"+7","capital":"Moscow"},
  {"code":"RW","name":"Rwanda","flag":"🇷🇼","region":"Africa","dialCode":"+250","capital":"Kigali"},
  {"code":"KN","name":"Saint Kitts and Nevis","flag":"🇰🇳","region":"Americas","dialCode":"+1-869","capital":"Basseterre"},
  {"code":"LC","name":"Saint Lucia","flag":"🇱🇨","region":"Americas","dialCode":"+1-758","capital":"Castries"},
  {"code":"VC","name":"Saint Vincent and the Grenadines","flag":"🇻🇨","region":"Americas","dialCode":"+1-784","capital":"Kingstown"},
  {"code":"WS","name":"Samoa","flag":"🇼🇸","region":"Oceania","dialCode":"+685","capital":"Apia"},
  {"code":"SM","name":"San Marino","flag":"🇸🇲","region":"Europe","dialCode":"+378","capital":"San Marino"},
  {"code":"ST","name":"São Tomé and Príncipe","flag":"🇸🇹","region":"Africa","dialCode":"+239","capital":"São Tomé"},
  {"code":"SA","name":"Saudi Arabia","flag":"🇸🇦","region":"Asia","dialCode":"+966","capital":"Riyadh"},
  {"code":"SN","name":"Senegal","flag":"🇸🇳","region":"Africa","dialCode":"+221","capital":"Dakar"},
  {"code":"RS","name":"Serbia","flag":"🇷🇸","region":"Europe","dialCode":"+381","capital":"Belgrade"},
  {"code":"SC","name":"Seychelles","flag":"🇸🇨","region":"Africa","dialCode":"+248","capital":"Victoria"},
  {"code":"SL","name":"Sierra Leone","flag":"🇸🇱","region":"Africa","dialCode":"+232","capital":"Freetown"},
  {"code":"SG","name":"Singapore","flag":"🇸🇬","region":"Asia","dialCode":"+65","capital":"Singapore"},
  {"code":"SK","name":"Slovakia","flag":"🇸🇰","region":"Europe","dialCode":"+421","capital":"Bratislava"},
  {"code":"SI","name":"Slovenia","flag":"🇸🇮","region":"Europe","dialCode":"+386","capital":"Ljubljana"},
  {"code":"SB","name":"Solomon Islands","flag":"🇸🇧","region":"Oceania","dialCode":"+677","capital":"Honiara"},
  {"code":"SO","name":"Somalia","flag":"🇸🇴","region":"Africa","dialCode":"+252","capital":"Mogadishu"},
  {"code":"ZA","name":"South Africa","flag":"🇿🇦","region":"Africa","dialCode":"+27","capital":"Pretoria"},
  {"code":"SS","name":"South Sudan","flag":"🇸🇸","region":"Africa","dialCode":"+211","capital":"Juba"},
  {"code":"ES","name":"Spain","flag":"🇪🇸","region":"Europe","dialCode":"+34","capital":"Madrid"},
  {"code":"LK","name":"Sri Lanka","flag":"🇱🇰","region":"Asia","dialCode":"+94","capital":"Sri Jayawardenepura Kotte"},
  {"code":"SD","name":"Sudan","flag":"🇸🇩","region":"Africa","dialCode":"+249","capital":"Khartoum"},
  {"code":"SR","name":"Suriname","flag":"🇸🇷","region":"Americas","dialCode":"+597","capital":"Paramaribo"},
  {"code":"SE","name":"Sweden","flag":"🇸🇪","region":"Europe","dialCode":"+46","capital":"Stockholm"},
  {"code":"CH","name":"Switzerland","flag":"🇨🇭","region":"Europe","dialCode":"+41","capital":"Bern"},
  {"code":"SY","name":"Syria","flag":"🇸🇾","region":"Asia","dialCode":"+963","capital":"Damascus"},
  {"code":"TW","name":"Taiwan","flag":"🇹🇼","region":"Asia","dialCode":"+886","capital":"Taipei"},
  {"code":"TJ","name":"Tajikistan","flag":"🇹🇯","region":"Asia","dialCode":"+992","capital":"Dushanbe"},
  {"code":"TZ","name":"Tanzania","flag":"🇹🇿","region":"Africa","dialCode":"+255","capital":"Dodoma"},
  {"code":"TH","name":"Thailand","flag":"🇹🇭","region":"Asia","dialCode":"+66","capital":"Bangkok"},
  {"code":"TL","name":"Timor-Leste","flag":"🇹🇱","region":"Asia","dialCode":"+670","capital":"Dili"},
  {"code":"TG","name":"Togo","flag":"🇹🇬","region":"Africa","dialCode":"+228","capital":"Lomé"},
  {"code":"TO","name":"Tonga","flag":"🇹🇴","region":"Oceania","dialCode":"+676","capital":"Nuku'alofa"},
  {"code":"TT","name":"Trinidad and Tobago","flag":"🇹🇹","region":"Americas","dialCode":"+1-868","capital":"Port of Spain"},
  {"code":"TN","name":"Tunisia","flag":"🇹🇳","region":"Africa","dialCode":"+216","capital":"Tunis"},
  {"code":"TR","name":"Turkey","flag":"🇹🇷","region":"Asia","dialCode":"+90","capital":"Ankara"},
  {"code":"TM","name":"Turkmenistan","flag":"🇹🇲","region":"Asia","dialCode":"+993","capital":"Ashgabat"},
  {"code":"TV","name":"Tuvalu","flag":"🇹🇻","region":"Oceania","dialCode":"+688","capital":"Funafuti"},
  {"code":"UG","name":"Uganda","flag":"🇺🇬","region":"Africa","dialCode":"+256","capital":"Kampala"},
  {"code":"UA","name":"Ukraine","flag":"🇺🇦","region":"Europe","dialCode":"+380","capital":"Kyiv"},
  {"code":"AE","name":"United Arab Emirates","flag":"🇦🇪","region":"Asia","dialCode":"+971","capital":"Abu Dhabi"},
  {"code":"GB","name":"United Kingdom","flag":"🇬🇧","region":"Europe","dialCode":"+44","capital":"London"},
  {"code":"US","name":"United States","flag":"🇺🇸","region":"Americas","dialCode":"+1","capital":"Washington D.C."},
  {"code":"UY","name":"Uruguay","flag":"🇺🇾","region":"Americas","dialCode":"+598","capital":"Montevideo"},
  {"code":"UZ","name":"Uzbekistan","flag":"🇺🇿","region":"Asia","dialCode":"+998","capital":"Tashkent"},
  {"code":"VU","name":"Vanuatu","flag":"🇻🇺","region":"Oceania","dialCode":"+678","capital":"Port Vila"},
  {"code":"VE","name":"Venezuela","flag":"🇻🇪","region":"Americas","dialCode":"+58","capital":"Caracas"},
  {"code":"VN","name":"Vietnam","flag":"🇻🇳","region":"Asia","dialCode":"+84","capital":"Hanoi"},
  {"code":"YE","name":"Yemen","flag":"🇾🇪","region":"Asia","dialCode":"+967","capital":"Sana'a"},
  {"code":"ZM","name":"Zambia","flag":"🇿🇲","region":"Africa","dialCode":"+260","capital":"Lusaka"},
  {"code":"ZW","name":"Zimbabwe","flag":"🇿🇼","region":"Africa","dialCode":"+263","capital":"Harare"}
]
Verify: array.length === 195. Then confirm "195 COUNTRIES READY"

2. frontend/src/data/languages.json — 20 languages:
[
  {"code":"en","name":"English","nativeName":"English","rtl":false,"flag":"🇬🇧","hfModel":null},
  {"code":"hi","name":"Hindi","nativeName":"हिंदी","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-hi"},
  {"code":"gu","name":"Gujarati","nativeName":"ગુજરાતી","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-gu"},
  {"code":"ta","name":"Tamil","nativeName":"தமிழ்","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-ta"},
  {"code":"te","name":"Telugu","nativeName":"తెలుగు","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-te"},
  {"code":"bn","name":"Bengali","nativeName":"বাংলা","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-bn"},
  {"code":"mr","name":"Marathi","nativeName":"मराठी","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-mr"},
  {"code":"ml","name":"Malayalam","nativeName":"മലയാളം","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-ml"},
  {"code":"kn","name":"Kannada","nativeName":"ಕನ್ನಡ","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-kn"},
  {"code":"pa","name":"Punjabi","nativeName":"ਪੰਜਾਬੀ","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-pa"},
  {"code":"or","name":"Odia","nativeName":"ଓଡ଼ିଆ","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-or"},
  {"code":"ur","name":"Urdu","nativeName":"اردو","rtl":true,"flag":"🇵🇰","hfModel":"Helsinki-NLP/opus-mt-en-ur"},
  {"code":"as","name":"Assamese","nativeName":"অসমীয়া","rtl":false,"flag":"🇮🇳","hfModel":"Helsinki-NLP/opus-mt-en-as"},
  {"code":"es","name":"Spanish","nativeName":"Español","rtl":false,"flag":"🇪🇸","hfModel":"Helsinki-NLP/opus-mt-en-es"},
  {"code":"fr","name":"French","nativeName":"Français","rtl":false,"flag":"🇫🇷","hfModel":"Helsinki-NLP/opus-mt-en-fr"},
  {"code":"ar","name":"Arabic","nativeName":"العربية","rtl":true,"flag":"🇸🇦","hfModel":"Helsinki-NLP/opus-mt-en-ar"},
  {"code":"de","name":"German","nativeName":"Deutsch","rtl":false,"flag":"🇩🇪","hfModel":"Helsinki-NLP/opus-mt-en-de"},
  {"code":"pt","name":"Portuguese","nativeName":"Português","rtl":false,"flag":"🇧🇷","hfModel":"Helsinki-NLP/opus-mt-en-pt"},
  {"code":"ru","name":"Russian","nativeName":"Русский","rtl":false,"flag":"🇷🇺","hfModel":"Helsinki-NLP/opus-mt-en-ru"},
  {"code":"ja","name":"Japanese","nativeName":"日本語","rtl":false,"flag":"🇯🇵","hfModel":"Helsinki-NLP/opus-mt-en-ja"}
]
Confirm "20 LANGUAGES READY"

3. Run seed scripts:
python backend/scripts/seed_countries.py   (195 countries → PostgreSQL countries table)
python backend/scripts/seed_languages.py   (20 languages → PostgreSQL languages table)
python backend/scripts/seed_categories.py  (18 domains → PostgreSQL categories table)

Confirm: "ALL DATA FILES READY — 195 countries, 20 languages, 18 domains"
```

---

## ═══════════════════════════════════
## WEEKLY PROMPTS (Send 1 per week)
## ═══════════════════════════════════

### WEEK 5 — Backend Foundation
```
BUILD WEEK 5: Create complete FastAPI backend foundation.

EXACT FILE LIST — create all in order:

1. backend/requirements.txt (complete, copy exactly):
fastapi==0.104.1 uvicorn[standard]==0.24.0 sqlalchemy[asyncio]==2.0.23
asyncpg==0.29.0 alembic==1.12.1 pydantic[email]==2.5.2 pydantic-settings==2.1.0
celery[redis]==5.3.6 redis==5.0.1 elasticsearch[async]==8.11.0 httpx==0.25.2
python-jose[cryptography]==3.3.0 passlib[bcrypt]==1.7.4 python-multipart==0.0.6
spacy==3.7.2 scikit-learn==1.3.2 sentence-transformers==2.2.2 feedparser==6.0.10
beautifulsoup4==4.12.2 trafilatura==1.7.0 langdetect==1.0.9
sentry-sdk[fastapi]==1.39.1 firebase-admin==6.3.0 sendgrid==6.11.0
reportlab==4.0.7 python-docx==1.1.0 aiofiles==23.2.1 Pillow==10.1.0
lime==0.2.0.1 pyotp==2.9.0 qrcode==7.4.2 slowapi==0.1.9
google-auth==2.25.2 prometheus-fastapi-instrumentator==6.1.0

2. backend/.env.example (ALL 35 variables documented)
3. backend/app/core/config.py (Pydantic Settings reading from .env)
4. backend/app/core/database.py (AsyncPG + AsyncSessionLocal + get_db + Base)
5. backend/app/core/redis_client.py (Upstash async Redis, get/set/delete/expire)
6. backend/app/core/elastic_client.py (ES8 async client, article mapping with dense_vector(384))
7. backend/app/core/security.py (JWT HS256, bcrypt w=12, password validation)
8. backend/app/core/exceptions.py (NotFoundError, AuthError, RateLimitError, AIServiceError, etc.)
9. backend/app/core/logger.py (structlog JSON logging)
10. backend/app/main.py (complete FastAPI app: Sentry, CORS, rate limit, /health, /ready, all routers registered)
11. backend/app/workers/celery_app.py (Celery + beat schedule: news every 5min, digest at midnight)
12. backend/docker-compose.yml (postgres:16, redis:7, elasticsearch:8, backend, celery_worker, celery_beat)

Verify: python -c "from app.main import app; print('OK')"
Commit: "feat(backend): implement base FastAPI structure, database config and celery redis setup"
```

### WEEK 6 — Auth + Onboarding + Admin
```
BUILD WEEK 6: Complete authentication system with ALL login flows.

Create:
1. backend/app/models/user.py — User, UserProfile, UserPreference, UserSession, UserOnboarding
   (User must have: role ENUM with 7 values, google_id, github_id for OAuth)

2. backend/app/api/auth/routes.py — ALL 18 auth endpoints exactly as listed in RULE 1:
   POST /auth/register — creates user + sends OTP via SendGrid (100/day free)
   POST /auth/login — email+password, returns access_token + refresh_token
   GET  /auth/google → returns redirect URL to Google OAuth
   GET  /auth/google/callback → exchanges code for tokens, creates/finds user
   GET  /auth/github → returns redirect URL to GitHub OAuth
   GET  /auth/github/callback → exchanges code for tokens
   POST /auth/forgot-password → generates 6-digit OTP, stores in Redis with 10min TTL
   POST /auth/verify-reset-otp → validates OTP, returns reset_token
   POST /auth/reset-password → uses reset_token to hash + save new password
   POST /auth/2fa/setup → generates TOTP secret via pyotp, returns QR code base64
   POST /auth/2fa/verify → validates TOTP code, sets is_2fa_enabled=true
   GET  /auth/sessions → lists active sessions from user_sessions table
   DELETE /auth/sessions/{id} → marks session inactive

3. backend/app/api/onboarding/routes.py — 9 endpoints for 8 steps + complete
   POST /onboarding/complete → creates: default workspace + 3 default folders +
   1 starter note saying "Welcome to your workspace!" + reading list collection
   based on user's selected interests and role

4. backend/app/api/admin/routes.py — admin-only endpoints with RBAC check:
   GET  /admin/users (list, search, filter by role/country/status/date)
   PUT  /admin/users/:id (change role, suspend, activate)
   DELETE /admin/users/:id (soft delete)
   GET  /admin/analytics (DAU, MAU, top features, article counts, error rates)
   POST /admin/announcements (system-wide message, stored + shown as banner)
   PUT  /admin/content/:id/moderate (flag/unflag article, hide/show)

5. backend/tests/test_auth.py — write 25 tests covering:
   register success, duplicate email fails, invalid password fails,
   login success, wrong password fails, JWT validation, token refresh,
   forgot password flow, 2FA setup/verify, session listing/revocation

Run: alembic revision --autogenerate -m "user_auth"
Run: alembic upgrade head
Run: pytest tests/test_auth.py -v (25 tests must pass)
Commit: "feat(auth): oauth, 2FA, JWT, onboarding, admin backend — all flows working"
```

### WEEK 7 — All Database Models + Seed Data
```
BUILD WEEK 7: Create ALL remaining models and complete seed data.

Create these model files (see folder structure in SYSTEM PROMPT):
- backend/app/models/article.py (Article, ArticleEmbedding, ArticleCategory, StoryCluster)
- backend/app/models/source.py (Source, SourceCredibilityHistory)
- backend/app/models/credibility.py (CredibilityScore, BiasScore, FactCheck, BlockchainVerification)
- backend/app/models/workspace.py (ALL 11 workspace models listed in RULE 7)
- backend/app/models/exam.py (ExamType, SyllabusSection, PracticeQuestion, MockTest, TestAttempt, StudyPlan, KnowledgeGap)
- backend/app/models/social.py (StudyGroup, ForumThread, Streak, Achievement, LeaderboardEntry)
- backend/app/models/analytics.py (ReadingEvent, FeatureUsage)

Create ALL seed scripts:
- backend/scripts/seed_sources.py: seed 200 news sources with credibility scores
  Include: The Hindu (95), Reuters (97), BBC (94), NDTV (87), Times of India (88),
  Indian Express (91), Al Jazeera (85), NYT (93), Guardian (90), etc.
- backend/scripts/seed_upsc_syllabus.py: complete UPSC syllabus
  GS1: History & Culture, Geography, Social Issues (30 topics each = 90 topics)
  GS2: Polity, Governance, IR, Social Justice (100 topics total)
  GS3: Economy, Environment, Technology, Security, Agriculture (100 topics total)
  GS4: Ethics, Integrity, Aptitude (40 topics total)
- backend/scripts/seed_data.py: 10 demo users (one per role) + 500 articles + 100 PYQs per exam

Run: alembic revision --autogenerate -m "all_tables"
Run: alembic upgrade head
Run: python scripts/seed_countries.py && python scripts/seed_languages.py
Run: python scripts/seed_categories.py && python scripts/seed_sources.py
Run: python scripts/seed_upsc_syllabus.py && python scripts/seed_data.py
Run: pytest tests/test_database.py (write 15 tests for relationships)
Commit: "feat(database): 52-table schema complete, all models created, seed data loaded"
```

### WEEK 8 — Complete React Frontend Foundation
```
BUILD WEEK 8: Complete React 18 TypeScript frontend with all 24 themes and component library.

1. Initialize: npm create vite@latest frontend -- --template react-ts
2. Install ALL deps: (copy exact list from RULE 4 of system prompt)

3. Create frontend/src/styles/design-system.css with ALL token categories
4. Create ALL 24 theme files in frontend/src/styles/themes/ (all as listed in RULE 5)
   Each theme: [data-theme="name"] { --color-surface-base: ...; (all 40+ token overrides) }

5. Create ALL Redux slices (5 slices as listed in folder structure)

6. Create ALL base UI components in frontend/src/components/ui/:
   Button, Input, Badge, Modal, Skeleton, Toast, Select, Tabs, Progress, Switch, Tooltip

7. Create ALL layout components:
   AppLayout, Sidebar (with mobile overlay), TopNav, BottomNav, PublicLayout

8. Create router with ALL routes (public + protected + admin + 404)

9. Create auth pages: Login (3 options + forgot password link), 
   Register (role selection embedded), ForgotPassword (3 steps with OTP)

10. Create public/manifest.json (complete PWA manifest)

11. Create useTheme hook: reads Redux themeSlice, sets data-theme on documentElement,
    persists to localStorage, listens for system preference changes

Test: npm run dev → login page loads, all 24 themes apply on toggle, no TypeScript errors
Commit: "feat(frontend): React 18 foundation, 24 themes, component library, auth pages, PWA manifest"
```

### WEEK 9 — World-Class UI + News Backend + AI Pipeline
```
BUILD WEEK 9: Premium frontend components + news integration + AI pipeline.

PART A — PREMIUM FRONTEND COMPONENTS:
Create all components listed in frontend/src/components/premium/:
- GlassCard.tsx: glassmorphism effect, Framer Motion hover y:-4, shadow increase
- CredibilityBadge.tsx: colored badge (green/yellow/red), hover shows 6 dimensions, click navigates
- BiasIndicator.tsx: left-center-right spectrum bar with animated marker
- FloatingToolbar.tsx: appears on 200px scroll, 8 action buttons
- InfiniteScrollFeed.tsx: Intersection Observer, React Query infinite scroll, skeleton loading
- AnimatedButton.tsx: spring physics tap animation

Create Dashboard page (/dashboard):
- Role-specific widgets (see RULE 12)
- Time-of-day greeting
- Smart summary strip (5 one-line updates)
- Trending tabs (8 tabs)
- Exam countdown (if role has exam target)
- Breaking news strip (polling every 60s)
- Quick tools bar

Create ArticleDetail page (/article/:id):
- Full-width hero image
- Reading progress bar
- FloatingToolbar
- CredibilityBadge (full size in sidebar)
- BiasIndicator
- Text selection popup
- Related articles

PART B — NEWS INTEGRATION BACKEND:
- backend/app/services/ai/huggingface_client.py: COMPLETE with ALL 15 models + Redis cache
- backend/app/services/news/news_scraper.py: NewsAPI client + error handling
- backend/app/services/news/rss_scraper.py: 50+ RSS feeds from countries.json
- backend/app/services/news/deduplicator.py: ES kNN cosine sim deduplication
- backend/app/services/credibility/scorer.py: all 6 dimensions + LIME explanation
- backend/app/workers/news_worker.py: Celery task @every_5_minutes
- All news endpoints: /news/feed, /news/trending/:tab, /article/:id, /ai/summarize

Test: npm run dev + uvicorn → dashboard loads with real data, article credibility badge shows
Commit: "feat(week9): world-class UI, news integration, credibility scoring, AI pipeline ready"
```

### WEEKS 10-16 — CONDENSED
```
WEEK 10: Build ALL 48 pages. All public pages (Landing/About/Features/Trust/Pricing).
Complete 8-step Onboarding Wizard with all steps working. Settings page with ALL 10 tabs
from RULE 10 (all settings must actually change behavior). Categories/Explore/Trending pages.
Complete AI backend: translate (20 langs), bias detect, UPSC mapper. Profile page.
Git commit: "feat(week10): all 48 pages, settings (all tabs functional), complete AI services"

WEEK 11: Complete Workspace — ALL 11 modules from RULE 7, every module has full CRUD UI + endpoints.
TipTap note editor with AI assist. SM-2 flashcards with review interface. Drag-drop mindmaps.
Exam Hub: UPSC dashboard (GS heatmap + countdown), mock test engine (100Q, 2hr, negative marking),
essay practice with AI evaluation, PYQ database. Today's Special (all 195 countries, any date).
Teacher Hub: classroom material generator, quiz builder, grade book.
Git commit: "feat(week11): workspace 11 modules complete, exam hub, today's special worldwide"

WEEK 12: Study groups with real-time collaborative editing (Yjs CRDT + WebSocket).
Source Intelligence Hub (credibility history chart, ownership, coverage fingerprint).
3D Knowledge Graph (Three.js force-directed, entity nodes, click navigation).
Discussion forum with AI moderation. Gamification: streaks/25 badges/leaderboard.
Journalism Hub. AI Assistant (full conversational, context injection, voice in/out).
Git commit: "feat(week12): collaboration, source intelligence, 3D knowledge graph, AI assistant"

WEEK 13: AI Tutor COMPLETE from RULE 8 (5 levels, voice response with speed control,
adaptive level, practice questions, exam tips, session history).
Audio learning (TTS for all articles, 8 Indian language voices).
PWA: Workbox service worker, offline 200 articles + all workspace (Dexie.js IndexedDB),
background sync, push notifications (FCM).
Premium UX: all Framer Motion springs, page transitions, 100+ keyboard shortcuts,
parallax effects, focus mode with Pomodoro timer.
Git commit: "feat(week13): AI tutor with voice, PWA offline complete, premium UX polish"

WEEK 14: Blockchain IPFS verification (web3.storage free).
OWASP hardening (run ZAP scanner, fix all issues). WCAG 2.1 AA (axe-core 0 violations).
Cross-device PWA test (all 7 platforms, document results). Android APK (Expo EAS Build).
Subscription plan enforcement (check limits, show upgrade prompts). GDPR controls.
Git commit: "feat(week14): blockchain, OWASP clean, WCAG AA, all platforms verified, APK built"

WEEK 15: pytest 90%+ coverage, Playwright 12 E2E tests, Locust 200-user load test (P95<500ms).
Database: EXPLAIN ANALYZE + add missing indexes. Bundle optimization (<1MB gzipped).
Production: Vercel + Railway + Neon PostgreSQL + Cloudflare + Sentry + UptimeRobot all live.
GitHub Actions CI/CD with auto-rollback. Run FINAL CHECKLIST from RULE 15.
Git commit: "feat(week15): 200-user load test PASSED, production deployed, CI/CD complete"

WEEK 16: OpenAPI docs (214 endpoints with examples). Architecture diagrams (6 SVGs).
User manual (50+ pages PDF). IEEE research paper (10 pages). 32-slide GTU presentation.
10-minute HD demo video (see PRESENTATION_PROMPT.md for script).
Git commit: "docs(final): research paper, user manual, diagrams, 32-slide presentation, v1.0.0"
Git tag: v1.0.0 — GTU Final Year Project Production Release
```

---

## 🚨 ERROR FIXES REFERENCE

```
HF 503 (model loading)    → await asyncio.sleep(20); retry
HF 429 (rate limit)       → return Redis cached result; if no cache return graceful fallback message
Neon PostgreSQL connection/SSL error → verify the Neon DATABASE_URL, TLS configuration, and pool_pre_ping=True.
Upstash connection error   → URL must start with rediss:// (with double s for SSL)
Bonsai disk full           → delete embeddings older than 30 days nightly
Framer Motion hydration    → use suppressHydrationWarning on animated elements
TipTap SSR error           → wrap editor in useEffect, dynamic import
Yjs WebSocket disconnect   → implement reconnection with exponential backoff
Three.js memory leak       → always call geometry.dispose() + material.dispose() on unmount
iOS Safari PWA offline     → use Cache API (not IndexedDB alone) for service worker
RTL layout broken          → ensure dir="rtl" is on document root AND flex containers use flex-end
Theme flash on load        → read theme from localStorage BEFORE React renders (inline script in index.html)
Android back button        → handle popstate events, implement custom back navigation
```

---

*SHESH9094 Complete Build Prompt v2.0*
*For Antigravity + Gemini Flash 3*
*Covers: Data initialization + Weeks 5-16 + All 16 rules + Error fixes*
