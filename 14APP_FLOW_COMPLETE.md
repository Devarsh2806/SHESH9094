# 🗺️ SHESH9094 — COMPLETE APP FLOW ARCHITECTURE
## Every Screen, State, Transition, and User Journey
### Version 1.0 | Canonical App Flow Reference | All Platforms

---

> **Document Purpose:** This is the single source of truth for how every user moves through SHESH9094 — from the first visit at shesh9094.com to the deepest workspace interaction. Every screen, every decision point, every state, every redirect, every validation, and every edge case is documented here. No ambiguity. No gaps. This document is used by developers, designers, QA engineers, and AI coding assistants to implement the product with zero compromises.

---

## 🧭 FLOW OVERVIEW (Top-Level Map)

```
ENTRY POINTS
├── shesh9094.com (web browser — any device)
├── Direct app URL (already installed)
├── Deep link from share/referral
├── Browser extension click
└── Push notification tap

↓

PUBLIC ZONE (no auth required)
├── [SCREEN 001] Landing / Download Hub
├── [SCREEN 002] Features Overview
├── [SCREEN 003] Pricing Page
├── [SCREEN 004] About Page
├── [SCREEN 005] Trust & Methodology
├── [SCREEN 006] Login
├── [SCREEN 007] Register
├── [SCREEN 008] Forgot Password
├── [SCREEN 009] Email Verification Pending
└── [SCREEN 010] Error Pages (404 / 500 / Offline)

↓

ONBOARDING ZONE (post-verify, pre-preferences)
├── [SCREEN 011] Onboarding Step 1 — Role Selection
├── [SCREEN 012] Onboarding Step 2 — Goals
├── [SCREEN 013] Onboarding Step 3 — Country Selection (195 countries)
├── [SCREEN 014] Onboarding Step 4 — Language Selection (All world languages)
├── [SCREEN 015] Onboarding Step 5 — Age Input
├── [SCREEN 016] Onboarding Step 6 — Interest Map (50+ categories)
├── [SCREEN 017] Onboarding Step 7 — Theme Selection (24 themes)
├── [SCREEN 018] Onboarding Step 8 — Workspace Scaffold (AI setup)
└── [SCREEN 019] Welcome / "Your Intelligence Hub is Ready"

↓

AUTHENTICATED ZONE (main app)
├── [SCREEN 020] Home Dashboard
├── [SCREEN 021] Article Detail (Smart View)
├── [SCREEN 022] Local Trending Page
├── [SCREEN 023] Global Trending Page
├── [SCREEN 024] Explore / Discovery
├── [SCREEN 025] Categories Hub
├── [SCREEN 026] Category Detail
├── [SCREEN 027] Sports Hub
├── [SCREEN 028] Sport Detail (per sport)
├── [SCREEN 029] Share Market Hub
├── [SCREEN 030] Stock/Asset Detail
├── [SCREEN 031] Free Library
├── [SCREEN 032] Book/Document Reader
├── [SCREEN 033] Novel Hub
├── [SCREEN 034] Novel Reader
├── [SCREEN 035] Workspace (Root)
├── [SCREEN 036] Workspace Document Editor
├── [SCREEN 037] Notes (Root)
├── [SCREEN 038] Note Editor
├── [SCREEN 039] Exam Hub
├── [SCREEN 040] Knowledge Hub
├── [SCREEN 041] Teacher Hub
├── [SCREEN 042] Journalism Hub
├── [SCREEN 043] AI Assistant
├── [SCREEN 044] 3D Knowledge Graph
├── [SCREEN 045] History Page
├── [SCREEN 046] Profile Page (Own)
├── [SCREEN 047] Profile Page (Other User)
├── [SCREEN 048] Settings Page
├── [SCREEN 049] Source Intelligence Page
├── [SCREEN 050] Search Results
└── [SCREEN 051] Today's Special

ADMIN ZONE (devmontu.43@gmail.com only)
└── [SCREENS 052–065] Admin Panel (all sections)
```

---

## 🟢 PUBLIC ZONE — DETAILED FLOWS

### [SCREEN 001] — LANDING / DOWNLOAD HUB
**URL:** shesh9094.com
**Auth Required:** No

**On Load Logic:**
1. Device OS auto-detected → primary CTA button label set accordingly:
   - Android → "Download for Android (.apk)"
   - iOS → "Install on iOS (PWA)"
   - Windows → "Download for Windows (.exe)"
   - macOS → "Download for macOS (.dmg)"
   - Linux → "Download for Linux (.AppImage)"
   - Unknown → "Open in Browser"
2. If user has valid JWT cookie → redirect immediately to [SCREEN 020] (bypass landing)
3. If referral code in URL (?ref=CODE) → store in localStorage + show "You were invited by [Name]" banner

**All Download Options (always visible in Download Center section):**

| Platform | Format | Served From |
|---|---|---|
| Android 8.0+ | .apk direct download | Cloudflare R2 |
| iOS 14+ | PWA add-to-home instructions | Modal guide |
| Windows 10/11 | .exe installer | Cloudflare R2 |
| Windows portable | .zip (no install) | Cloudflare R2 |
| macOS 11+ | .dmg universal | Cloudflare R2 |
| Linux Ubuntu 20.04+ | .deb package | Cloudflare R2 |
| Linux universal | .AppImage | Cloudflare R2 |
| Linux Snap | Snap Store | External link |
| Web (any) | Open in browser | Direct link |

**Page Sections (scroll order):**
1. Hero: headline + subheadline + primary CTA (auto-detected) + secondary "See Features" CTA + animated device mockup
2. Download Center: 9-platform grid with icons, file sizes, version numbers
3. Feature Highlights: 6 animated pillar cards
4. "Who Is This For?": 7 role cards — click any to see role-specific features
5. Screenshots Carousel: real app screenshots, swipeable, auto-advances every 4s
6. Pricing Preview: 4 plan cards, "Most Popular" badge on Student plan
7. Testimonials: real user quotes with verified account badge
8. FAQ: 10 questions, collapsible accordion
9. Footer: App / Docs / Blog / Privacy / Terms / Contact / Social links

**CTA Redirects:**
- "Getting Started" → [SCREEN 007] Register
- "Login" (top nav) → [SCREEN 006]
- Download buttons → file download + analytics event logged

---

### [SCREEN 006] — LOGIN PAGE
**URL:** shesh9094.com/login
**Redirect if authed:** → [SCREEN 020]

**Layout:** Split — left: animated app preview / right: login form

**Form Fields:**
- Email address (format validated on blur)
- Password (show/hide toggle)
- "Remember me" checkbox (extends session to 30 days)
- "Forgot password?" → [SCREEN 008]

**OAuth Buttons:**
- Continue with Google (OAuth 2.0 PKCE)
- Continue with GitHub
- Continue with Apple (for iOS users)

**Validation & Security:**
- Email existence not revealed before submit (shows only after: "Email not found")
- After 5 failed attempts: account locked 15 minutes + alert email to user
- Rate limiting enforced server-side (not just client-side)

**2FA Step (if enabled on account):**
Shown after correct email + password:
- Email OTP: "Enter the 6-digit code sent to your email" (10 min expiry)
- TOTP: "Enter your authenticator app code"
- Passkey: "Authenticate with your passkey (Touch ID / Face ID / Windows Hello)"
- "Resend code" button with 60-second cooldown
- Backup code option if authenticator unavailable

**On Success:**
- First-time user (no onboarding): → [SCREEN 011]
- Returning user: → [SCREEN 020]
- Deep link: → original destination preserved

**Error States:**
- "Incorrect password" (after submit)
- "Account not found" + "Register instead?" link
- "Email not verified" + "Resend verification" button
- "Account suspended — contact support"
- "Too many attempts — try again in [countdown]"

---

### [SCREEN 007] — REGISTER PAGE
**URL:** shesh9094.com/register

**Step 1 — Basic Info:**
- Full Name (2–80 chars)
- Email (format-validated + uniqueness check via API on blur, debounced 800ms)
  - "This email is already registered" → "Login instead?" link
- Password (8+ chars, 1 uppercase, 1 number, 1 special char)
  - Real-time strength meter: Weak / Fair / Strong / Very Strong
  - HaveIBeenPwned API check: warning if email in breach database (not blocked)
- Confirm Password (must match, validated on blur)
- ToS + Privacy Policy checkbox (required)
- Referral code field (optional, pre-filled if from referral link)

**Step 2 — Role Selection:**
7 role cards, single select required:
1. Student / UPSC Aspirant
2. Journalist / Writer
3. Researcher / Academic
4. Teacher / Educator
5. Market Watcher / Trader
6. General Reader
7. Institution / Organization

**Step 3 — Email Sent Confirmation:**
- "Check your inbox at [email]"
- Resend button (60s cooldown)
- "Change email" → back to Step 1
- Auto-polling (every 5s for 5 minutes): if user verifies in another tab → auto-advance to [SCREEN 011]

**OAuth Path:**
- Google/GitHub/Apple buttons on Step 1 → account created or linked → Step 2 (role selection) → email verified automatically → [SCREEN 011]

---

### [SCREEN 008] — FORGOT PASSWORD
**Step 1:** Enter email → "Send Reset Code"
**Step 2:** Enter 6-digit OTP (10 min expiry, 3 attempts allowed)
**Step 3:** New password + confirm (strength meter shown)
**Step 4:** Success → "Password changed — Login now" → [SCREEN 006]

---

### [SCREEN 009] — EMAIL VERIFICATION PENDING
**Polling behavior:** Checks verification status every 5 seconds. If verified elsewhere → auto-redirect to [SCREEN 011]

**Token Validation (when user clicks link in email):**
- Valid + not expired → account activated → [SCREEN 011]
- Expired (>24h) → "Link expired — resend?" option
- Already verified → redirect to [SCREEN 006] with "Already verified" message
- Invalid token → error with support link

---

## 🟡 ONBOARDING ZONE — DETAILED FLOWS

**Governing Rules:**
- Cannot bypass onboarding on first login
- Steps 1–4 are required (no skip)
- Steps 5–7 have "Skip (use defaults)" option
- Step 8 (workspace scaffold) is automatic — no user action needed
- Progress saved to database: user can close browser and resume from last completed step
- All selections take effect immediately on the backend (feed personalized as each step completes)

---

### [SCREEN 011] — ROLE SELECTION
Header: "Welcome, [Name]! Let's set up your experience."
Subheader: "What best describes you?"

**7 Role Cards (visual, animated hover):**
Each has: large icon + role name + 2-line description + "Unlocks:" chip list

| Role | What It Unlocks |
|---|---|
| Student | UPSC Exam Hub, Syllabus Mapping, Flashcards, Streak Tracker |
| Journalist | Source Intelligence, Story Tracker, Credibility Deep-Dive |
| Researcher | Knowledge Graph, Citation Tools, Academic Papers |
| Teacher | Quiz Generator, Lesson Plans, Classroom Tools |
| Market Watcher | Full Market Module, Portfolio News, Sentiment AI |
| General Reader | Smart curation, clean interface, personalized feed |
| Institution | Team Management, SSO, Bulk Tools, Admin Dashboard |

"Continue" button active only after selection.

---

### [SCREEN 012] — GOALS
Header: "What do you want to achieve?"
Subheader: "Select all that apply."

Goal options adapt to selected role:
- Student goals: UPSC prep / Stay updated / Build habit / Save study time / Master analysis / Improve speed
- Journalist goals: Credible sources / Story tracking / Competitive intel / Research archive
- Market Watcher goals: Portfolio news / Market sentiment / Company tracking / Global events
- General Reader goals: Stay informed / Broaden perspective / Kill echo chamber / Learn something daily

Minimum 1 selection required.

---

### [SCREEN 013] — COUNTRY SELECTION (195 Countries)
Header: "Where are you based?"
Subheader: "Personalizes your local news, language, and market data."

**UI:**
- Search input (filters list in real-time)
- Auto-detected suggestion at top: "Are you in [Detected Country]? [Yes ✓] [No ×]"
- Scrollable list: country flag + country name + native name
- Grouped by continent (collapsible headers)
- All 195 UN-recognized countries present

**Effect on App:**
- Local Trending Page defaults to this country
- News sources filtered to include this country's publications
- Market module sets default currency
- Language step pre-suggests this country's primary language

---

### [SCREEN 014] — LANGUAGE SELECTION
Header: "Your language preferences"

**Two Settings:**
1. App UI Language (menus, buttons, labels in the app interface)
   - Supported: English, Hindi, Bengali, Tamil, Telugu, Kannada, Marathi, Gujarati, Malayalam, Punjabi, Odia, Urdu, Spanish, French, German, Arabic, Portuguese, Russian, Japanese, Korean, Chinese (Simplified/Traditional)
2. Content Language (language of news articles and AI responses)
   - All world languages with available Helsinki-NLP/opus-mt translation models (100+)
   - Shown as: native name + English name + flag

**Additional Toggles:**
- "Also show English content alongside [language]" (bilingual mode)
- "Translate all non-[language] articles automatically"

Pre-suggestion based on [SCREEN 013] country selection.

---

### [SCREEN 015] — AGE INPUT
Header: "How old are you?"
Note: "We ask your age, not your date of birth."

**UI:**
- Large number input OR draggable slider (10–100)
- Number updates live as slider moves
- "I'd prefer not to say" → defaults to 25 for content purposes

**Effect:**
- Under 18: adult market content filtered, simpler AI explanations defaulted
- 18–25: student/aspirant tips shown, exam hub featured prominently
- 25–40: professional features highlighted
- 40+: larger default font suggestion offered

---

### [SCREEN 016] — INTEREST MAP (50+ Categories)
Header: "What topics interest you?"
Subheader: "Pick at least 3. More selections = better personalization."

**Visual grid of category tiles (multi-select):**
Politics / Economy / Technology / Science / Environment / Health / Defence / Education / Sports / Cricket / Football / Cinema / Literature / History / Geography / Philosophy / Law / Business / Startups / Agriculture / Space / AI & Machine Learning / Climate / International Relations / Culture / Art / Music / Travel / Food / Social Issues / Gender & Rights / Religion & Society / Energy / Infrastructure / Cybersecurity / Finance / Cryptocurrency / Real Estate / Automobiles / Fashion / Gaming / E-Sports / Fitness / Medical / Parenting / Books / Stock Market / Commodities / Geopolitics / Science & Tech Policy / Urban Development

**Tile Design:**
- Icon + label
- "Recommended for [Role]" blue border on role-relevant ones
- Selected: filled accent color + checkmark
- Minimum 3 enforced

---

### [SCREEN 017] — THEME SELECTION
Header: "Choose your visual style"
Subheader: "You can change anytime and explore all 24 themes in settings."

**8 representative theme previews (live app preview screenshot updates):**
1. Intelligence Blue (dark, blue — default)
2. Global Dark (OLED pure black)
3. Editorial Classic (white, newspaper serif)
4. Academic Calm (cream, warm)
5. Exam Focus (minimal, green)
6. Premium Gold (dark, gold)
7. Minimal Glass (frosted, light)
8. Midnight AI (deep purple)

Click theme: preview screenshot transitions to show that theme applied to real app screens.
"Skip — use Intelligence Blue (default)" available.

---

### [SCREEN 018] — WORKSPACE SCAFFOLD
Header: "Setting up your workspace..."

**Automated sequence (animated, 2–4 seconds):**
- "Creating your workspace folders..." — role-appropriate folder structure created
- "Adding starter content..." — 2 example notes pre-created
- "Personalizing your feed..." — initial feed filters applied
- "Almost ready..." — final confirmation

**Folders created by role:**
- Student: "UPSC Notes" / "Current Affairs [Month Year]" / "Flashcard Bank" / "Bookmarked Articles" / "Mock Test Results"
- Journalist: "Story Files" / "Source Research" / "Interview Notes" / "Drafts" / "Published Archive"
- Market Watcher: "Market Research" / "Stock Analysis" / "Earnings Tracker" / "Portfolio Watch" / "Economic Data"
- Teacher: "Lesson Plans" / "Class Notes" / "Quiz Bank" / "Student Resources" / "Current Affairs Teaching"
- Researcher: "Research Papers" / "Literature Review" / "Data Notes" / "Citations" / "Draft Chapters"
- General Reader: "Saved Articles" / "Reading Lists" / "Notes" / "Interesting Finds"

All real — not placeholders. Actual database records created.

---

### [SCREEN 019] — WELCOME SCREEN
Header: "Your Intelligence Hub is Ready, [Name]! 🎉"

**Content:**
- Subtle animated confetti (Framer Motion, not intrusive)
- Setup summary card: "Country: [Flag + Name] | Language: [Name] | Role: [Role] | Theme: [Theme name]"
- "Your feed is personalized and ready"
- 3 Quick Start cards: "Read today's top story" / "Explore your workspace" / "Try AI Assistant"
- Big primary CTA: "Enter SHESH9094" → [SCREEN 020]

---

## 🔵 AUTHENTICATED ZONE — DETAILED FLOWS

### [SCREEN 020] — HOME DASHBOARD
**URL:** app.shesh9094.com/home

**Desktop Layout (3-column):**
- Column 1 (240px): Navigation sidebar (persistent, collapsible to icon-only)
- Column 2 (fluid): Main content feed
- Column 3 (320px): Intelligence sidebar

**Sidebar Navigation (Left):**
App logo + search bar at top, then:
Home / Trending Local / Trending Global / Explore / Categories / Sports / Markets / Library / Novels / Workspace / Notes / Exam Hub / Knowledge Hub / Journalism Hub / Teacher Hub / AI Assistant / Knowledge Graph / Today's Special / History
Divider → Profile avatar + name / Settings / Theme Toggle

**Mobile Layout:**
Bottom tab bar: Home / Trending / Explore / Workspace / Profile
Full-screen navigation drawer for remaining items

**Center Column — Content (scroll order):**
1. Header: "Good [morning/afternoon/evening], [Name] [emoji based on time of day]"
   - Date: "Wednesday, April 23, 2026" — synced to device, always accurate
   - Time: "14:32 IST" — live, updates every minute
2. Breaking News Strip (WebSocket-powered): horizontal scrolling cards, red pulsing dot, auto-updates every 60s
3. Smart Summary Strip: "Today's 5 most important developments" — AI-generated, updated every 2 hours
4. Trending Tab Selector: [Global] [National] [Local] [My Topics] [Exam Focus] [Business] [Defence] [Tech]
5. AI Digest Widget: [3-min brief] [10-min deep dive] [Exam focus brief] — expandable, "Listen" button
6. Infinite article feed: Intersection Observer auto-triggers next page at 80% scroll

**Article Card Components (in feed):**
- Source logo + name + time published (relative: "2 hours ago" + absolute on hover: "April 23 at 12:30 IST")
- Headline (H3, max 2 lines with ellipsis)
- Hero thumbnail (16:9, lazy-loaded, WebP)
- Category tag + subcategory tag
- Journalism type badge (Breaking / Developing / Analysis / Opinion / etc.)
- Credibility Score badge (colored circle: red <40 / amber 40–70 / green >70)
- Bias mini-indicator (3-segment horizontal bar: left lean / center / right lean)
- Read time estimate ("6 min read")
- Quick actions: [Summarize] [Save ♥] [Share]

**Right Intelligence Sidebar:**
- AI Digest Widget (expanded version)
- Live Trending Topics: top 10 with article velocity count
- Market Quick View: NIFTY + SENSEX live (if market open) or last close
- Watchlist preview (top 3 from user's market watchlist)
- Today's Exam Goal (if Exam Hub active): "UPSC Day 47 — 2 topics remaining"
- Workspace Recent: last 3 opened documents
- Quick Tools: [Summarize a URL] [Ask AI anything] [Generate Flashcards]

**Real-Time Connections:**
- WebSocket 1: Breaking news updates
- WebSocket 2: Live score ticker (if any cricket/football match in progress)
- WebSocket 3: Market price ticker (when market is open)

---

### [SCREEN 021] — ARTICLE SMART DETAIL PAGE
**URL:** app.shesh9094.com/article/[slug]

**Reading Progress Bar:** Fixed top of viewport, fills as user scrolls (also shows % in tooltip)

**Article Header Block:**
- Headline (H1, Cal Sans 32–42px)
- Subtitle / Deck (if available)
- Hero image (full-width, aspect-ratio-preserved, alt text auto-generated)
- Caption + photographer credit
- Published: "April 23, 2026 at 14:30 IST" AND "(2 hours ago)" — always both
- Updated: only shown if article was edited after publication
- Author: clickable → author page (all articles by this person)
- Publication: clickable → [SCREEN 049] Source Intelligence
- Section/Category in original publication
- Word count + read time
- Language badge (shows "Translated from Hindi" if auto-translated)
- Journalism type badge

**Floating Action Toolbar (appears after 200px scroll, sticky left edge):**
[Summarize] [Explain] [Translate] [Listen] [Highlight] [Add to Notes] [Save] [Share] [More...]
Keyboard shortcut hints shown on desktop hover.

**Article Body:**
- Full article text, sanitized (no tracking scripts, no cookie walls)
- Typography: Inter 18px, 1.65 line-height, 68ch max-width, fluid padding
- Click any paragraph → "Add note about this section" tooltip appears
- Select any text → popup: [Highlight (5 colors)] [Note] [Define] [Explain with AI] [Flashcard] [Copy] [Search]

**Right Panel (sticky, desktop only):**
- Credibility Score (circular meter 0–100 with color ring)
- Score Breakdown (accordion):
  - Source Reputation /30
  - Cross-source Coverage /25
  - Fact-check Status + links to fact-checkers
  - Historical Accuracy /20
  - Claim Specificity /15
  - AI Content Analysis /10
- Bias Spectrum: visual slider from Far-Left to Far-Right, article position marked
- Fact-Check Panel: status icon + organization references
- "This story covered by [N] other sources" → expand to see comparison list

**Below Article Body:**
- Story Development Timeline: horizontal scrollable, shows how this story evolved with dates
- AI Panels (tabs):
  - Summary (3 levels: Quick / Standard / Detailed — slider to switch)
  - Key Entities (people / organizations / places / concepts — click any to open related news)
  - UPSC Relevance (GS paper, topic, subtopic — shown only if relevant)
  - Historical Context ("Background: This connects to the 2023 border tensions because...")
  - Impact Analysis (who is affected, how, estimated scale)
- Related Articles ("More on this story")
- Source Comparison ("How [4 publications] covered the same event")
- Knowledge Graph Snippet (mini 3-node preview) + "Explore full graph" → [SCREEN 044]

**Audio Mode:**
- "Listen" → floating bottom player: Play/Pause / Speed 0.75x–2x / Voice selector / Progress bar / minimize
- Article text: current sentence highlighted as it is read
- Continues playing if user navigates to other pages (background audio)

**Edge Cases:**
- Article URL broken / not found: custom 404 article page + "Search for this topic" CTA
- Article paywalled: show all available metadata + AI-generated brief (based on public summary) + original link
- Article in foreign language: auto-translated + "Translated from [Language]" badge + "View original" option
- Offline: shows cached version with "Reading offline" banner if previously loaded

---

### [SCREEN 022] — LOCAL TRENDING
**URL:** app.shesh9094.com/trending/local

**Header:** "[Flag] Trending in [Country Name]"
**Subheader:** "Live: updated [X] minutes ago"

**Content:**
1. Top Trending Topics strip (horizontal scroll): 10 topics with article velocity (N articles/hour)
2. Category Tabs: [All] [Politics] [Economy] [Tech] [Sports] [Entertainment] [Health] [Regional]
3. News Cards — sorted by trending score (velocity × credibility × recency)
   - Journalism type badge on each card
   - Regional tag (e.g., state for India: "Maharashtra" / "Tamil Nadu")
   - "Covered by [N] local sources" badge
4. Regional Breakdown: for India — state-wise top story; for USA — state-wise; etc.
5. Breaking News Section (if active): pulsing red-border cards
6. Trending Search Queries: top 10 local searches right now

If user changes country in Settings → this page refreshes immediately to new country.

---

### [SCREEN 023] — GLOBAL TRENDING
**URL:** app.shesh9094.com/trending/global

**Content:**
1. World Heat Map (interactive D3.js choropleth): tap any country → popover with top 3 stories from that country
2. Global Top 10 (aggregated from 500+ worldwide sources, real-time)
3. Regional Sections: [Asia-Pacific] [Europe] [Americas] [Africa] [Middle East] [South Asia] [Southeast Asia]
4. Category Filter: [All] [Politics] [Science] [Tech] [Climate] [Economy] [Conflict] [Health] [Culture]
5. Global Consensus Stories: articles covered by 10+ countries simultaneously — special badge
6. Cross-Country Story Comparison: "How India / USA / China / UK are framing this story"
7. Wire Services Live: Reuters / AP / AFP / ANI / PTI — live dispatch feed
8. Misinformation Radar: stories flagged by 3+ international fact-checkers

**Journalism Type Badges (shown on all cards in both trending pages):**
- 🔴 BREAKING (published < 30 min ago)
- 🟠 DEVELOPING (story still unfolding, multiple updates)
- 🟡 EXCLUSIVE (first reported by this source)
- 🔵 INVESTIGATION (investigative report)
- 🟣 ANALYSIS (expert analysis)
- ⚪ OPINION (editorial/op-ed)
- 🟢 FACT-CHECK (claim verification)
- 📋 EXPLAINER (background context)
- 📊 DATA REPORT (data-driven)
- 🎤 INTERVIEW (Q&A format)

---

### [SCREEN 029] — SHARE MARKET HUB
**URL:** app.shesh9094.com/markets

**Market Status Banner (top):** Pre-Market / Market Open / Market Closed / After-Hours
**Countdown timer:** "Market opens in 2h 14m" (real-time, device-synced)
**Global exchange clocks:** NSE / BSE / NYSE / NASDAQ / LSE / TSE — all shown in user's local time AND exchange local time

**Tab Navigation:**
[Overview] [Indian Markets] [Global Markets] [Stocks] [Commodities] [Crypto] [Forex] [Market News] [Watchlist]

**Overview Tab:**
- Index cards (live): NIFTY 50, SENSEX, BANK NIFTY + NASDAQ, S&P 500, DOW + FTSE, DAX, Nikkei, Hang Seng
- Each: current value / day change / % change / sparkline
- Sector Heatmap (color-coded treemap by sector performance)
- Top Gainers (5) / Top Losers (5) — today
- Fear & Greed Index (circular meter 0–100)
- VIX with explanation tooltip
- Market news strip (last 5 articles from financial sources)

**Stock Detail → [SCREEN 030]:**
Search any ticker or company name.

---

### [SCREEN 030] — STOCK / ASSET DETAIL
**URL:** app.shesh9094.com/markets/stock/[TICKER]

**Header:** Company name + ticker + exchange (NSE/BSE/NASDAQ)
**Live price** (large, color-coded) + day change + % change
**Price timestamp:** "Last updated: [exact time]" — synced to data source

**Chart Section:**
- Timeframe selector: 1D / 5D / 1M / 3M / 6M / 1Y / 5Y / Max
- Chart type: Line / Candlestick / OHLC / Area
- Technical overlays: SMA (20, 50, 200) / EMA / RSI / MACD / Bollinger Bands
- Volume bars below main chart
- Powered by TradingView Lightweight Charts (free, MIT)

**Fundamentals Tab:**
P/E Ratio / EPS / Market Cap / Revenue / Net Profit / Dividend Yield / Beta / 52W High / 52W Low / Promoter Holding %

**AI Intelligence Tab:**
- AI Sentiment Score: Bullish / Neutral / Bearish (based on last 50 news articles) + confidence %
- News-to-Price Correlation chart: historical sentiment score overlaid with price
- Earnings preview (before earnings date) / Earnings analysis (after)
- "What analysts say": consensus Buy / Hold / Sell from multiple brokerages

**News Tab:**
- All recent articles mentioning this company
- Each card shows credibility score + journalism type
- Sorted by date (newest first)
- Credibility filter: hide articles below threshold

**Financials Tab:**
- P&L Statement (Quarterly + Annual)
- Balance Sheet
- Cash Flow Statement
- Charts for revenue, profit, margins over time

**Add to Watchlist:** button → adds to user's default watchlist or prompts watchlist selection

---

### [SCREEN 035] — WORKSPACE ROOT
**URL:** app.shesh9094.com/workspace

**Layout (Notion-inspired):**
- Left: Folder tree (collapsible, drag-reorderable, create/rename/delete folders)
- Right: Document list for selected folder OR document editor if document selected

**States:**
- Empty folder: "No documents here — create your first" empty state with illustration
- First visit: role-appropriate folders from onboarding scaffold visible
- "New Document" button: creates untitled document, immediately editable
- Recent documents strip at top

---

### [SCREEN 038] — NOTE EDITOR (Full)
**URL:** app.shesh9094.com/notes/[note-id]

**Auto-Save System:**
- Every keypress → debounced 500ms → save triggered
- Save states displayed: "Saving..." (spinner) → "Saved ✓ [timestamp]"
- Version snapshots: saved every 30 seconds (keep last 50 versions)
- Version History sidebar: "Restore this version" button on any past version
- Offline: edits saved to IndexedDB → "Offline — changes saved locally" banner → auto-sync on reconnect
- Cross-device conflict: "This note was edited on another device — [Compare] [Keep This] [Keep Other]"

**Editor Toolbar:**
B / I / U / S / Code / H1-H6 / Quote / Bullet / Numbered / Checklist / Table / Image / Divider / Callout / Math / Link / Emoji / Color / Slash-menu (/)

**AI Panel (right side, collapsible):**
- "Ask AI about this note" — AI reads note and answers questions
- "Continue writing" — suggests next paragraph
- "Summarize this note"
- "Convert to flashcards"
- "Grammar check"
- "Find related articles"

**Split-Pane Mode (when opened from article page):**
- Left: Article (read-only scrollable)
- Right: Note editor
- Text highlighted in article → auto-quoted in note with source attribution

**Export:**
PDF / Markdown / DOCX / Plain Text / Copy to clipboard

---

### [SCREEN 046] — PROFILE PAGE (OWN)
**URL:** app.shesh9094.com/profile/[username]

**Sections:**
1. Profile Header: avatar (80x80) / full name / @username / role badge / verified badge / premium badge / location (city + country flag) / bio (200 chars) / social links / follower count / following count / "Edit Profile" button / "Share Profile" button
2. Activity Graph: 365-day grid (GitHub-style), green square intensity = articles read that day. Below: "Current streak: [N] days 🔥" / "Longest streak: [N] days" / "Total articles read: [N]"
3. Reading Statistics: total read / total reading time (hours) / favorite categories (top 5 donut chart) / favorite sources (top 5)
4. Achievements & Badges: earned (full color) / locked (greyscale with "X more to unlock" text)
5. Public Reading Lists (if any published publicly)
6. Linked Accounts: bound emails listed / OAuth connections shown

**Edit Profile Mode (same page, inline):**
- Click any field to edit in-place
- Avatar: click → file picker → crop tool → upload
- Inline changes save on blur (no separate "Save" page)

---

### [SCREEN 048] — SETTINGS PAGE
**URL:** app.shesh9094.com/settings

**Layout:** Left category nav + right settings panel

**Category Navigation:**
Account & Identity / Preferences & Personalization / Content Preferences / Notifications / Privacy / Theme & Display / AI & Personalization / Workspace / Integrations / Subscription & Billing

**Country Setting (under Preferences & Personalization):**
- Searchable dropdown with all 195 countries + flags + native names
- Change → immediate feed refresh to new country

**Language Setting:**
- App UI language (from 22 supported)
- Content language (100+ world languages)

**Theme & Display — 24 Theme Picker:**
Grid of 24 theme cards (3 columns on desktop)
Each: thumbnail preview + theme name
Click any: instant live preview (no page reload, CSS variables swap)
Confirm: saved to account, synced across all devices

**24 Themes List:**
Intelligence Blue Dark / Intelligence Blue Light / Global Dark / Editorial Classic Light / Editorial Classic Dark / Academic Calm / Exam Focus Green / Exam Focus Minimal / Premium Gold Dark / Premium Gold Light / Minimal Glass / Midnight AI / Neon Cyber / Warm Sunset / Forest Green / Arctic White / Deep Ocean / Rose Quartz / Amber Glow / Carbon Black / Lavender Mist / Paper & Ink / Saffron India / Jade Dynasty

Light/Dark/Auto/Scheduled modes available per active theme.

**Subscription & Billing (under Settings):**
- Current plan shown
- Upgrade/Downgrade links
- Billing history with download invoice buttons
- Referral program: unique link + stats (referred / joined / converted / rewards)
- Cancel subscription (requires confirmation + reason collection)

**Danger Zone (bottom of Account section):**
- "Export all my data" (GDPR — generates zip within 24h, emailed)
- "Deactivate account" (30-day recoverable)
- "Permanently delete account" (14-day grace, then irreversible)

---

### [SCREEN 052] — ADMIN LOGIN
**URL:** shesh9094.com/admin/login
**Middleware:** Rejects any email other than devmontu.43@gmail.com at routing level — form never even processes

**Fields:**
- Email (pre-validated: must be devmontu.43@gmail.com)
- Admin password (separate credential from user account)
- TOTP code (mandatory, 6-digit authenticator)

**Security:**
- 3 failed attempts → IP blocked 60 minutes
- Every failed attempt → immediate alert email to devmontu.43@gmail.com
- Every successful login → alert email with IP address and device info
- Session: 30 minutes idle auto-logout
- All admin activity logged to immutable audit trail

---

### [SCREEN 053] — ADMIN DASHBOARD
**URL:** shesh9094.com/admin
**Distinct from user-facing app:** separate design system (dark professional, no user themes)

**Admin Sidebar:**
Dashboard / Users / Content / Payments / AI Models / Feature Flags / Announcements / Security / Analytics / System

**Dashboard Metrics (all live via WebSocket):**
- Users online NOW
- New registrations: today / this week / this month
- Server CPU % + Memory % (gauges)
- API requests/second (live line graph, last 5 min)
- Error rate: 5xx per minute
- Revenue: today / MRR / ARR
- Database: active connections / average query time
- Redis: memory usage / cache hit rate
- Celery: queue depth per queue / active workers
- Elasticsearch: cluster health (green/yellow/red)
- CDN: cache hit ratio / bandwidth
- Sentry: last 5 errors with stack trace links + "Mark resolved" button

**Users Section:**
- Paginated table: email / role / plan / country / joined / last active / status
- Search by email/name
- Filter by role, plan, country, status
- Click any user → full detail view with all their data
- Actions: suspend / unsuspend / delete / force password reset / force email re-verify / give free premium

**Content Section:**
- All articles in system: source / date / credibility / bias / status
- Manual credibility override (admin can set score for any article)
- Manual remove/flag any article
- Scraper status: last fetch time per source / success/fail
- Trigger manual scrape
- Source blacklist management

**Feature Flags:**
- List of all feature flags
- Toggle any feature on/off globally
- Roll out to % of users (e.g., 10% beta rollout)
- Per-user flag override (give specific user access to beta feature)

**Announcements:**
- Create platform-wide banner / notification
- Target: All users / specific country / specific plan
- Schedule: immediate or at specific date/time
- Preview before sending

---

## 🔁 CROSS-CUTTING FLOWS

### Global Search (Ctrl+K / Cmd+K)
Trigger: keyboard shortcut or clicking sidebar search bar

- Full-screen semi-transparent overlay
- Search input (auto-focused)
- Results as you type (debounced 300ms, min 2 characters)
- Result categories: [Articles] [Topics] [Sources] [Notes] [Books] [Stocks] [People]
- Recent searches (shown before typing begins)
- Trending searches (shown before typing)
- Advanced filters: date range / source / language / credibility threshold / category
- "Search in my notes" toggle (searches personal note content)
- Escape key or click outside → closes overlay

---

### Offline Mode
Detect: service worker intercepts failed fetch → fires offline event

1. "You're offline — showing cached content" toast (non-blocking)
2. Navigation still works (shell cached by service worker)
3. Articles cached via Workbox (background sync, up to 100 articles)
4. Note and workspace edits → saved to IndexedDB
5. Read progress, highlights → queued for sync
6. Reconnect: "Back online — syncing [N] changes..." → all queued operations flush

---

### Theme Switching
- Quick toggle (sidebar): light ↔ dark of current theme
- Full picker (Settings): all 24 themes with live preview
- Change persists in database → syncs to all logged-in devices within 5 seconds
- CSS custom properties swap on theme change (no page reload)

---

### Push Notification Deep Links
- Breaking news notification → [SCREEN 021] with that article slug
- Exam reminder → [SCREEN 039] Exam Hub
- Streak alert → [SCREEN 020] with streak widget highlighted
- Market alert → [SCREEN 030] with triggered stock
- New follower → [SCREEN 047] that user's profile

---

### Article → Notes Split-Pane
1. User on [SCREEN 021] → clicks "Add to Notes" in toolbar
2. Split-pane opens: article (left, read-only) + note editor (right)
3. Note title: pre-filled with article headline
4. Any text selected in article → button "Add to note as quote" → blockquote inserted in editor
5. Source citation auto-appended at note bottom
6. Auto-save active from first character typed
7. "Open full editor" → [SCREEN 038] with article context preserved
8. "Close split view" → returns to full article

---

### Referral Flow
1. User: Settings → Subscription → Referral Program
2. See: unique URL (shesh9094.com/join?ref=UNIQUECODE) + QR code
3. Share options: copy / WhatsApp / Twitter / LinkedIn / Telegram / download card
4. New user visits link → referral code stored → [SCREEN 007] shows "Invited by [Name]" banner
5. New user registers + verifies → referral registered
6. New user completes first paid subscription → reward triggers:
   - Referrer: +1 month Student plan free
   - Referred: +14 days Professional trial

---

## 📱 PLATFORM-SPECIFIC NOTES

### Android APK
- Back button: handled via React Navigation (goes back in stack, exits app on root screen)
- Bottom tab bar replaces left sidebar (5 tabs: Home / Trending / Explore / Workspace / Profile)
- Share intent: other Android apps can share URLs to SHESH9094 (opens article in app)
- Notification channels: Breaking News / Exam / Market / Social (each independently configurable)
- APK auto-update prompt: if admin pushes new version → in-app "Update available" banner

### iOS (PWA)
- "Add to Home Screen" prompt: shown after 3rd visit (custom in-app banner, since iOS blocks native prompts)
- Push notifications: available only after adding to home screen on iOS 16.4+
- Haptic feedback on key actions (save, bookmark)
- Safe area insets handled (notch, Dynamic Island, home indicator)

### Windows (PWA / Electron)
- Taskbar icon
- Windows toast notifications (native style)
- Ctrl+K for search (consistent)
- Offline mode: full capability via service worker

### macOS (PWA / Electron)
- Menu bar icon (Electron)
- Cmd+K for search
- macOS notification style
- Touch Bar support on compatible MacBooks (Electron): article quick actions

### Web (Browser)
- Full PWA capabilities: installable from Chrome/Edge/Firefox
- Keyboard shortcut cheatsheet accessible via "?" key
- Multi-tab support: each tab is independent session

---

## ✅ APP FLOW QA MASTER CHECKLIST

**Authentication:**
- [ ] Register → verify → onboard → dashboard: end-to-end complete
- [ ] OAuth (Google / GitHub / Apple): each tested
- [ ] Login with 2FA (email OTP / TOTP / passkey): each tested
- [ ] Forgot password: all 3 steps tested
- [ ] Session expiry: auto-logout and redirect tested
- [ ] Failed login lockout after 5 attempts tested

**Onboarding:**
- [ ] All 8 steps with each of 7 role types: tested
- [ ] Skip behavior on optional steps: defaults applied correctly
- [ ] Browser close mid-onboarding → resume on next login: tested
- [ ] All 195 countries in Step 3: verified
- [ ] All world languages in Step 4: verified

**Article Intelligence:**
- [ ] Published date/time shown in correct user timezone: tested on 5 timezones
- [ ] Author clickable → correct author page
- [ ] Publication clickable → correct source intelligence page
- [ ] Credibility score consistent across same article
- [ ] Fact-check links open correct external sources
- [ ] AI summary loads within 3 seconds
- [ ] Audio reading works with background playback

**Trending Pages:**
- [ ] Local trending reflects correct country (tested with 10 countries)
- [ ] Global trending aggregates from international sources
- [ ] Journalism type badges accurate
- [ ] Trending topics update in real-time

**Market Module:**
- [ ] Live prices update correctly during market hours
- [ ] "Market closed" state shows correctly outside hours
- [ ] Charts render for all timeframes
- [ ] AI sentiment score present on stock detail pages
- [ ] Watchlist saves and persists

**Admin Panel:**
- [ ] Only devmontu.43@gmail.com can access /admin
- [ ] All other emails rejected before form submission
- [ ] Failed login alert email delivered
- [ ] Feature flags toggle takes effect within 30 seconds across all active users
- [ ] User suspend/unsuspend functions correctly

**Cross-Device:**
- [ ] All flows on Android / iOS PWA / Windows / macOS / Linux / Chrome Web: tested
- [ ] Theme change on one device syncs to others within 5 seconds
- [ ] Notes edited offline sync correctly on reconnect
- [ ] Push notifications received on all platforms where supported
- [ ] All download links from shesh9094.com functional and serve correct files

---

*APP FLOW ARCHITECTURE — SHESH9094*
*Version 1.0 | April 23, 2026*
*Single source of truth for all screens, states, and transitions.*
*Zero ambiguity. Zero placeholders. Zero compromise.*
