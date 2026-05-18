# SHESH9094 — INTEGRATIONS REFERENCE
## Every Third-Party Service, How It Connects, What It Does
## Agent: Check Before Adding Any External Dependency

---

> Rule: Every integration must be in this file.
> Rule: No new external service without updating this file and getting user approval.
> Rule: All API clients use the wrapper files listed — never call external APIs directly.

---

## AI & ML SERVICES

### HuggingFace Inference API
```
Wrapper:    backend/app/modules/ai/hf_client.py
Auth:       Bearer token — settings.HUGGINGFACE_API_TOKEN
Endpoint:   https://api-inference.huggingface.co/models/{model_id}
Used for:   Summarization, classification, embeddings, bias, TTS
Cache:      Redis DB 1 — all results cached, TTL varies per model
Fallback:   sklearn local models for classifier and credibility
Free limit: ~30,000 requests/month
Dashboard:  https://huggingface.co/settings/tokens

Models in use (see AI_PIPELINE_REFERENCE.md for full details):
  facebook/bart-large-cnn          → summarization
  facebook/bart-large-mnli         → zero-shot category classification
  sentence-transformers/all-MiniLM-L6-v2 → semantic embeddings
  cardiffnlp/twitter-roberta-base-sentiment → bias/sentiment
  Helsinki-NLP/opus-mt-*           → translation (100+ language pairs)
  facebook/mms-tts                 → text-to-speech
  deepset/roberta-base-squad2      → question answering (MCQ)
```

### spaCy (Local — No API Call)
```
Wrapper:    backend/app/modules/ai/ner_extractor.py
Install:    python -m spacy download en_core_web_sm xx_ent_wiki_sm
Used for:   Named Entity Recognition (Stage 3 of pipeline)
Cost:       Zero — runs locally in Python process
Models:     en_core_web_sm (English), xx_ent_wiki_sm (multilingual)
```

### scikit-learn (Local — No API Call)
```
Wrapper:    backend/app/modules/ai/credibility.py
            backend/app/modules/exam/upsc_classifier.py
Used for:   Credibility calibration (RF), UPSC relevance (LR+TFIDF)
Cost:       Zero — runs locally
Model files: backend/models/credibility_rf.pkl
             backend/models/upsc_lr.pkl
             backend/models/upsc_tfidf.pkl
```

---

## NEWS DATA SERVICES

### NewsAPI
```
Wrapper:    backend/app/modules/news/scraper.py → NewsAPIScraper class
Auth:       API key — settings.NEWSAPI_KEY
Endpoint:   https://newsapi.org/v2/
Free limit: 100 requests/day, developer sources only
Dashboard:  https://newsapi.org/account
Used for:   Top headlines from 70+ English publications
Rate limit: Implemented in scraper (max 1 req/5 min per source)
Error handling:
  429 → wait 60 seconds and retry
  401 → log critical alert (key expired)
  426 → plan limit hit (switch to GNews as primary)
```

### GNews API
```
Wrapper:    backend/app/modules/news/scraper.py → GNewsScraper class
Auth:       API key — settings.GNEWS_API_KEY
Endpoint:   https://gnews.io/api/v4/
Free limit: 100 requests/day
Dashboard:  https://gnews.io/
Used for:   Backup to NewsAPI, multilingual news sources
```

### The Guardian API
```
Wrapper:    backend/app/modules/news/scraper.py → GuardianScraper class
Auth:       API key — settings.GUARDIAN_API_KEY
Endpoint:   https://content.guardianapis.com/
Free limit: 5,000 requests/day (very generous)
Dashboard:  https://open-platform.theguardian.com/
Used for:   High-quality international journalism with full article access
```

### New York Times API
```
Wrapper:    backend/app/modules/news/scraper.py → NYTScraper class
Auth:       API key — settings.NYT_API_KEY
Endpoint:   https://api.nytimes.com/svc/
Free limit: 4,000 requests/day
APIs used:  Article Search, Top Stories, Most Popular
Dashboard:  https://developer.nytimes.com/
```

### MediaStack API
```
Wrapper:    backend/app/modules/news/scraper.py → MediaStackScraper class
Auth:       API key — settings.MEDIASTACK_API_KEY
Endpoint:   http://api.mediastack.com/v1/
Free limit: 500 requests/month
Dashboard:  https://mediastack.com/
Used for:   Hindi, Arabic, French news (multilingual coverage)
```

### RSS Feeds (No API Key Required)
```
Wrapper:    backend/app/modules/news/scraper.py → RSSFeedScraper class
Auth:       None (public RSS URLs)
Library:    feedparser 6.0.10
Configured: 150+ sources in sources DB table (rss_url column)
Rate limit: Respects robots.txt crawl-delay per source
Used for:   Indian regional sources not available via NewsAPI
```

---

## FINANCIAL DATA SERVICES

### yfinance (Local Library — No API Key)
```
Wrapper:    backend/app/modules/markets/yfinance_client.py
Auth:       None (uses Yahoo Finance unofficial API via session cookies)
Install:    pip install yfinance
Used for:   Stock prices, historical OHLCV, fundamentals
Free limit: ~10 requests/minute (no official limit, be conservative)
Cache:      Redis TTL=60s (market open), TTL=3600s (market closed)
Tickers:    NSE format: RELIANCE.NS, TCS.NS | NASDAQ: AAPL, GOOGL
Batch fetch: yf.download([list_of_tickers]) for multiple stocks in one call
Warning:    Yahoo Finance unofficial API may break without notice.
            Monitor for HTTP errors and add error alerting.
```

### Alpha Vantage
```
Wrapper:    backend/app/modules/markets/alphavantage_client.py
Auth:       API key — settings.ALPHAVANTAGE_API_KEY
Endpoint:   https://www.alphavantage.co/query
Free limit: 25 requests/day
Dashboard:  https://www.alphavantage.co/
Used for:   Fundamental data (P/E, EPS, earnings calendar)
            Use yfinance for price data, Alpha Vantage for fundamentals only
Cache:      Redis TTL=86400 (fundamentals change daily at most)
```

### CoinGecko API
```
Wrapper:    backend/app/modules/markets/coingecko_client.py
Auth:       API key — settings.COINGECKO_API_KEY (optional for demo key)
Endpoint:   https://api.coingecko.com/api/v3/
Free limit: 30 calls/minute (demo key)
Dashboard:  https://www.coingecko.com/en/api/pricing
Used for:   BTC, ETH, BNB, SOL prices and market data
Cache:      Redis TTL=60s (prices), TTL=300s (market data)
```

### ExchangeRate-API
```
Wrapper:    backend/app/modules/markets/forex_client.py
Auth:       API key — settings.EXCHANGERATE_API_KEY
Endpoint:   https://v6.exchangerate-api.com/v6/{key}/
Free limit: 1,500 requests/month
Dashboard:  https://www.exchangerate-api.com/
Used for:   USD/INR, EUR/INR and all currency pairs
Cache:      Redis TTL=3600 (forex rates update hourly)
```

---

## SPORTS DATA SERVICES

### TheSportsDB
```
Wrapper:    backend/app/modules/sports/sportsdb_client.py
Auth:       API key = "3" (free tier, literally the number 3)
Endpoint:   https://www.thesportsdb.com/api/v1/json/3/
Free limit: Free (paid Patreon for more endpoints)
Used for:   Leagues, teams, players, schedules (non-live data)
Cache:      Redis TTL=3600 (schedules), TTL=86400 (team info)
```

### football-data.org
```
Wrapper:    backend/app/modules/sports/football_client.py
Auth:       API key — settings.FOOTBALL_DATA_API_KEY
Endpoint:   https://api.football-data.org/v4/
Free limit: 10 requests/minute, major competitions
Dashboard:  https://www.football-data.org/client/register
Used for:   EPL, La Liga, Champions League live scores and standings
Cache:      Redis TTL=60s (live scores), TTL=3600s (standings)
```

### CricAPI
```
Wrapper:    backend/app/modules/sports/cricapi_client.py
Auth:       API key — settings.CRICAPI_KEY
Endpoint:   https://api.cricapi.com/v1/
Free limit: 100 requests/day
Dashboard:  https://cricapi.com/
Used for:   Cricket live scores, match schedules, player stats
Cache:      Redis TTL=30s (live match), TTL=3600s (historical)
Fallback:   ESPN Cricinfo unofficial API (when CricAPI limit hit)
```

---

## INFRASTRUCTURE SERVICES

### Cloudflare
```
Services used:
  DNS:      Domain name resolution (shesh9094.com → VPS IP)
  CDN:      Static asset caching (JS, CSS, images) at 250+ PoPs
  DDoS:     Automatic DDoS mitigation (free plan)
  WAF:      Web Application Firewall (OWASP rule set)
  R2:       Object storage for app downloads and audio files
  Workers:  Edge logic (geo-routing, A/B test splitting)

Auth:       API token — settings.CLOUDFLARE_API_TOKEN
R2 keys:    settings.CLOUDFLARE_R2_ACCESS_KEY_ID
            settings.CLOUDFLARE_R2_SECRET_ACCESS_KEY
Wrapper:    backend/app/modules/admin/cloudflare_client.py
Dashboard:  https://dash.cloudflare.com/

R2 buckets:
  shesh9094-downloads  → app installers (.apk, .exe, .dmg, .deb, .AppImage)
  shesh9094-audio      → generated TTS audio files (TTL=7 days)
  shesh9094-exports    → GDPR data export zips (TTL=7 days)
  shesh9094-backups    → Database backups (encrypted, TTL=30 days)
```

### Sentry (Error Monitoring)
```
Backend:    sentry_sdk initialized in backend/app/main.py
            import sentry_sdk
            sentry_sdk.init(dsn=settings.SENTRY_DSN, traces_sample_rate=0.1)
Frontend:   @sentry/react initialized in frontend/src/main.tsx
            Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN })
Dashboard:  https://sentry.io/
Used for:   Real-time error alerts, performance monitoring, release tracking
Sampling:   10% of transactions (traces_sample_rate=0.1) to stay in free tier
Free limit: 5,000 errors/month, 10,000 performance units/month
Alert rules:
  →  Email + Telegram on first occurrence of any new error
  →  Email if error rate exceeds 10/minute
```

### UptimeRobot
```
Auth:       Email/password (no API key needed for basic monitoring)
Dashboard:  https://uptimerobot.com/
Monitors:
  - https://shesh9094.com/health (every 5 min)
  - https://shesh9094.com (landing page, every 5 min)
Alert via:  Email to devmontu.43@gmail.com + Telegram bot
SLA target: 99.0% uptime (Phase 1)
```

### Gmail SMTP (Email Sending)
```
Wrapper:    backend/app/modules/auth/email_sender.py
Auth:       App password — settings.SMTP_PASSWORD
SMTP host:  smtp.gmail.com:587 (STARTTLS)
From:       devmontu.43@gmail.com
Used for:   Email verification, 2FA codes, daily digest, admin alerts
Free limit: 500 emails/day (Gmail SMTP)
Upgrade to: Resend.com (100/day free) or SendGrid (100/day free)
            when daily digest volume exceeds Gmail limits
Template engine: Jinja2 HTML templates in backend/templates/email/
Templates:
  verify_email.html
  reset_password.html
  2fa_code.html
  daily_digest.html
  admin_alert.html
  welcome.html
```

### IPFS (Web3.Storage)
```
Wrapper:    backend/app/modules/ai/ipfs_verifier.py
Auth:       web3.storage API token (or local go-ipfs node)
Endpoint:   Local IPFS node: http://localhost:5001/api/v0/
            OR web3.storage API: https://api.web3.storage/
Used for:   Article content verification (CID = SHA-256 of article text)
Free:       Local IPFS node (installed via IPFS Desktop)
            web3.storage: 5GB free storage
Cost:       Zero (content addressing, not storage of full articles)
```

---

## PAYMENTS (Phase 2.4 — Not Active Yet)

### Razorpay (Indian Payments)
```
Wrapper:    backend/app/modules/payments/razorpay_client.py
Auth:       settings.RAZORPAY_KEY_ID + settings.RAZORPAY_KEY_SECRET
Endpoint:   https://api.razorpay.com/v1/
Dashboard:  https://dashboard.razorpay.com/
Used for:   INR payments (UPI, cards, netbanking, wallets)
Status:     ⏳ Not active — test keys registered, awaiting KYC completion
Webhook:    POST /api/v1/payments/razorpay/webhook
            Verify: X-Razorpay-Signature header with HMAC-SHA256
            Events: payment.captured, payment.failed, subscription.charged
```

### Stripe (International Payments)
```
Wrapper:    backend/app/modules/payments/stripe_client.py
Auth:       settings.STRIPE_SECRET_KEY
Endpoint:   https://api.stripe.com/v1/ (via stripe Python SDK)
Dashboard:  https://dashboard.stripe.com/
Used for:   USD/EUR/GBP payments (cards, Apple Pay, Google Pay)
Status:     ⏳ Not active — test keys registered
Webhook:    POST /api/v1/payments/stripe/webhook
            Verify: stripe.Webhook.construct_event() with webhook secret
            Events: payment_intent.succeeded, subscription.created,
                    subscription.deleted, invoice.payment_failed
```

---

## OAUTH PROVIDERS

### Google OAuth 2.0
```
Wrapper:    backend/app/modules/auth/oauth.py → GoogleOAuthHandler
Flow:       Authorization Code with PKCE
Endpoints:
  Authorization: https://accounts.google.com/o/oauth2/v2/auth
  Token:         https://oauth2.googleapis.com/token
  UserInfo:      https://www.googleapis.com/oauth2/v3/userinfo
Scopes:     openid, email, profile
Dashboard:  https://console.cloud.google.com/apis/credentials
Redirect:   https://shesh9094.com/api/v1/auth/oauth/google/callback
```

### GitHub OAuth
```
Wrapper:    backend/app/modules/auth/oauth.py → GitHubOAuthHandler
Flow:       Authorization Code (no PKCE required — confidential client)
Endpoints:
  Authorization: https://github.com/login/oauth/authorize
  Token:         https://github.com/login/oauth/access_token
  UserInfo:      https://api.github.com/user
                 https://api.github.com/user/emails (for primary email)
Scopes:     read:user, user:email
Dashboard:  https://github.com/settings/developers
```

### Apple Sign In
```
Wrapper:    backend/app/modules/auth/oauth.py → AppleOAuthHandler
Flow:       Authorization Code with PKCE + JWT client secret
Status:     Available for iOS PWA users
Dashboard:  https://developer.apple.com/account/resources/identifiers
Note:       Requires Apple Developer account ($99/year)
            Implement when iOS App Store submission planned (Phase 2.5)
```

---

## ADDING A NEW INTEGRATION — REQUIRED STEPS

```
1. Get free API key (check free tier limits — must be sufficient for Phase 1)
2. Add to API_KEYS_REGISTRATION.md with exact registration steps
3. Add key name to backend/.env.example (with placeholder value)
4. Add to backend/app/config.py as Pydantic Settings field
5. Create wrapper file: backend/app/modules/[module]/[name]_client.py
   - Always include: auth, retry logic, Redis caching, error handling
   - Always raise HTTPException, never raw exceptions
6. Add to this file (INTEGRATIONS.md) with full documentation
7. Write unit tests for the wrapper (mock the HTTP calls)
8. Update PROGRESS_TRACKER.md

Never:
  - Call external APIs directly from routers or services
  - Store API keys in code (always from settings)
  - Skip caching for APIs with rate limits
  - Use paid APIs when a free alternative exists
```

---

## RATE LIMIT QUICK REFERENCE

| Service | Free Limit | Cache TTL | Strategy if Hit |
|---|---|---|---|
| HuggingFace | ~30k/month | 24h | Sklearn fallback |
| NewsAPI | 100/day | 5min | Switch to GNews |
| GNews | 100/day | 5min | Switch to Guardian |
| Guardian | 5000/day | 5min | Generous, unlikely |
| NYT | 4000/day | 5min | Skip gracefully |
| MediaStack | 500/month | 5min | Skip non-critical |
| Alpha Vantage | 25/day | 24h | Cache aggressively |
| CoinGecko | 30/min | 60s | Batch requests |
| ExchangeRate | 1500/month | 1h | Cache aggressively |
| CricAPI | 100/day | 30s | ESPN fallback |
| football-data | 10/min | 60s | Respect limit |
| TheSportsDB | Free | 3600s | No worries |
