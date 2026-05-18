# 🔑 SHESH9094 — API KEYS & SERVICES REGISTRATION GUIDE
## Every API You Need, Exact Registration Steps, Where to Put the Key
### Free Tier First — No Credit Card Until Phase 2

---

> **Rule:** Register all APIs in the order listed. 
> All keys go in `backend/.env` unless marked [FRONTEND].
> Use test/sandbox keys in dev. Switch to live keys before launch.

---

## TIER 1 — CRITICAL (App Cannot Run Without These)

### 1.1 HuggingFace Inference API
**Used for:** BART summarization, zero-shot classification, bias detection, sentence embeddings
**Free tier:** ~30,000 requests/month (sufficient for dev + early prod)
**Cost:** Free forever (upgrade to Inference Endpoints when needed, ~$0.06/hr)

```
Steps:
1. Go to: https://huggingface.co/join
2. Enter email, username, password → Sign up
3. Verify email
4. Go to: https://huggingface.co/settings/tokens
5. Click "New token"
6. Name: SHESH9094-PRODUCTION
7. Role: Read
8. Click "Generate a token"
9. Copy the token (starts with hf_...)

Add to .env:
HUGGINGFACE_API_TOKEN=hf_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

**Models to pre-accept/download:**
```
Visit and click "Agree to terms" on each:
- https://huggingface.co/facebook/bart-large-cnn
- https://huggingface.co/facebook/bart-large-mnli
- https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2
- https://huggingface.co/cardiffnlp/twitter-roberta-base-sentiment
```

---

### 1.2 Google OAuth 2.0
**Used for:** "Sign in with Google" on register/login pages
**Free tier:** Free forever (no limits on OAuth)

```
Steps:
1. Go to: https://console.cloud.google.com/
2. Click "Select a project" → "New Project"
3. Name: SHESH9094
4. Click "Create"
5. Left menu → "APIs & Services" → "Credentials"
6. Click "+ Create Credentials" → "OAuth client ID"
7. If prompted: "Configure Consent Screen"
   - User type: External → Create
   - App name: SHESH9094
   - User support email: devmontu.43@gmail.com
   - Developer email: devmontu.43@gmail.com
   - Click Save & Continue (skip scopes)
   - Add test users: your own email
   - Back to Credentials
8. Application type: "Web application"
9. Name: SHESH9094 Web
10. Authorized JavaScript origins:
    - http://localhost:5173
    - http://localhost:3000
    - https://shesh9094.com (add when domain is live)
11. Authorized redirect URIs:
    - http://localhost:8000/api/v1/auth/oauth/google/callback
    - https://shesh9094.com/api/v1/auth/oauth/google/callback
12. Click "Create"
13. Copy Client ID and Client Secret

Add to .env:
GOOGLE_CLIENT_ID=XXXXXXXXXXXX-XXXX.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-XXXXXXXXXXXXXXXXXXXXXXXX

Add to frontend/.env.local:
VITE_GOOGLE_CLIENT_ID=XXXXXXXXXXXX-XXXX.apps.googleusercontent.com
```

---

### 1.3 GitHub OAuth
**Used for:** "Sign in with GitHub" on register/login pages
**Free tier:** Free forever

```
Steps:
1. Go to: https://github.com/settings/developers
2. Click "New OAuth App"
3. Application name: SHESH9094
4. Homepage URL: https://shesh9094.com
5. Authorization callback URL: http://localhost:8000/api/v1/auth/oauth/github/callback
6. Click "Register application"
7. Copy Client ID
8. Click "Generate a new client secret"
9. Copy Client Secret

Add to .env:
GITHUB_CLIENT_ID=XXXXXXXXXXXXXXXXXXXX
GITHUB_CLIENT_SECRET=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 1.4 Gmail App Password (for Email Sending)
**Used for:** Email verification, 2FA codes, daily digest, notifications
**Free tier:** Free (Gmail SMTP, 500 emails/day)
**Upgrade path:** SendGrid free (100/day) → Resend.com ($20/mo for 50k)

```
Steps:
1. Go to your Google Account: https://myaccount.google.com/
2. Security → 2-Step Verification (must be enabled first)
3. Security → App passwords (scroll down)
4. Select app: "Mail"
5. Select device: "Windows Computer"
6. Click "Generate"
7. Copy the 16-character password (format: xxxx xxxx xxxx xxxx)
8. Remove the spaces when pasting

Add to .env:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=devmontu.43@gmail.com
SMTP_PASSWORD=xxxxxxxxxxxxxxxx  (no spaces)
SMTP_FROM_NAME=SHESH9094
SMTP_FROM_EMAIL=devmontu.43@gmail.com
```

---

## TIER 2 — NEWS DATA (Required for Content)

### 2.1 NewsAPI
**Used for:** Primary English news source (70+ publications)
**Free tier:** 100 requests/day, developer plan
**Paid:** $449/mo for production — switch to GNews as primary first

```
Steps:
1. Go to: https://newsapi.org/register
2. Enter name, email, password
3. Verify email
4. Go to: https://newsapi.org/account
5. Copy your API key

Add to .env:
NEWSAPI_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 2.2 GNews API
**Used for:** Backup news source, multilingual support
**Free tier:** 100 requests/day

```
Steps:
1. Go to: https://gnews.io/
2. Click "Get started for free"
3. Register with email
4. Verify email
5. Dashboard shows your API key

Add to .env:
GNEWS_API_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 2.3 The Guardian API
**Used for:** High-quality UK/international journalism, free full content access
**Free tier:** 5,000 requests/day (very generous)

```
Steps:
1. Go to: https://open-platform.theguardian.com/access/
2. Click "Register for a developer key"
3. Fill form: name, email, about (put "student project")
4. Verify email
5. API key emailed to you within minutes

Add to .env:
GUARDIAN_API_KEY=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
```

---

### 2.4 New York Times API
**Used for:** Premium US news, well-structured API
**Free tier:** 10 requests/min, 4,000 requests/day

```
Steps:
1. Go to: https://developer.nytimes.com/get-started
2. Create an account
3. My Apps → + New App
4. App name: SHESH9094
5. Enable: Article Search API, Top Stories API, Most Popular API
6. Copy API Key

Add to .env:
NYT_API_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 2.5 MediaStack API
**Used for:** Global multilingual news (Hindi, Arabic, French, Spanish)
**Free tier:** 500 requests/month

```
Steps:
1. Go to: https://mediastack.com/
2. Click "Get Free API Key"
3. Register
4. Dashboard → copy API access key

Add to .env:
MEDIASTACK_API_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## TIER 3 — FINANCIAL DATA (for Share Market Module)

### 3.1 Alpha Vantage
**Used for:** Stock fundamentals, earnings, financial statements
**Free tier:** 25 requests/day

```
Steps:
1. Go to: https://www.alphavantage.co/support/#api-key
2. Fill the form (no credit card required)
3. Key emailed immediately

Add to .env:
ALPHAVANTAGE_API_KEY=XXXXXXXXXXXXXXXX
```

---

### 3.2 CoinGecko (Crypto prices)
**Used for:** BTC, ETH, BNB, SOL prices
**Free tier:** 30 calls/min, no key needed for basic (add key for higher limits)

```
Steps:
1. Go to: https://www.coingecko.com/en/api
2. Click "Get Your Free API Key"
3. Register
4. Dashboard → copy Demo API key

Add to .env:
COINGECKO_API_KEY=CG-XXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 3.3 ExchangeRate-API (Forex)
**Used for:** USD/INR, EUR/INR and all currency pairs
**Free tier:** 1,500 requests/month

```
Steps:
1. Go to: https://www.exchangerate-api.com/
2. Enter email → "Get Free Key"
3. Verify email → API key shown on dashboard

Add to .env:
EXCHANGERATE_API_KEY=XXXXXXXXXXXXXXXXXXXXXXXX
```

---

## TIER 4 — SPORTS DATA

### 4.1 TheSportsDB
**Used for:** Leagues, teams, schedules across all sports
**Free tier:** Completely free (Patreon tier for more)

```
Steps:
1. Go to: https://www.thesportsdb.com/api.php
2. Free tier requires no registration
3. API key for free tier: 3 (yes, literally the number 3)

Add to .env:
THESPORTSDB_API_KEY=3
```

---

### 4.2 Football-Data.org
**Used for:** Football (soccer) live scores, standings
**Free tier:** 10 requests/min, major competitions

```
Steps:
1. Go to: https://www.football-data.org/client/register
2. Register with email
3. API key emailed

Add to .env:
FOOTBALL_DATA_API_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 4.3 CricAPI
**Used for:** Cricket scores and match data
**Free tier:** 100 requests/day

```
Steps:
1. Go to: https://cricapi.com/
2. Click "Sign Up"
3. Register → verify → dashboard shows API key

Add to .env:
CRICAPI_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## TIER 5 — INFRASTRUCTURE & MONITORING

### 5.1 Cloudflare (CDN + DNS + Security)
**Used for:** DNS, CDN, DDoS protection, WAF, R2 storage for downloads
**Free tier:** Free forever (R2 is free for 10GB storage, 1M operations/month)

```
Steps:
1. Go to: https://cloudflare.com/
2. Sign Up → verify email
3. Add your domain: shesh9094.com
4. Change nameservers at your domain registrar to Cloudflare's
5. Wait for DNS propagation (up to 24h but usually 5 min)

For R2 (file storage for app downloads):
1. Cloudflare Dashboard → R2 Object Storage → Create bucket
2. Bucket name: shesh9094-downloads
3. API Tokens → Create Token → R2 Token template
4. Copy Account ID, Access Key ID, Secret Access Key

Add to .env:
CLOUDFLARE_ACCOUNT_ID=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
CLOUDFLARE_R2_ACCESS_KEY_ID=XXXXXXXXXXXXXXXXXXXXXXXX
CLOUDFLARE_R2_SECRET_ACCESS_KEY=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
CLOUDFLARE_R2_BUCKET_NAME=shesh9094-downloads
CLOUDFLARE_R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com
```

---

### 5.2 Sentry (Error Tracking)
**Used for:** Real-time error alerts for backend + frontend
**Free tier:** 5,000 errors/month, 1 user

```
Steps:
1. Go to: https://sentry.io/signup/
2. Register with GitHub or email
3. Create Organization: SHESH9094
4. Create Project → Python (for backend)
5. Copy DSN URL (format: https://XXXX@XXXX.ingest.sentry.io/XXXX)
6. Create another project → JavaScript/React (for frontend)
7. Copy second DSN

Add to backend/.env:
SENTRY_DSN=https://XXXX@XXXX.ingest.sentry.io/XXXX

Add to frontend/.env.local:
VITE_SENTRY_DSN=https://XXXX@XXXX.ingest.sentry.io/XXXX
```

---

### 5.3 UptimeRobot (Uptime Monitoring)
**Used for:** Alert if app goes down
**Free tier:** 50 monitors, 5-minute check interval

```
Steps:
1. Go to: https://uptimerobot.com/
2. Register
3. Add New Monitor → HTTP(s)
4. URL: https://shesh9094.com/health
5. Friendly name: SHESH9094 Production API
6. Alert contact: devmontu.43@gmail.com
```

---

## TIER 6 — PAYMENTS (Phase 2 — Register Now, Activate Later)

### 6.1 Razorpay (Indian Payments)
**Used for:** INR payments, UPI, cards, netbanking for Indian users
**Free tier:** No monthly fee, 2% transaction fee

```
Steps:
1. Go to: https://dashboard.razorpay.com/signup
2. Register with business details (you can use individual/freelancer)
3. Business name: SHESH9094
4. Business type: Technology
5. Complete KYC (Aadhar + PAN — required for live payments)
6. For testing: Settings → API Keys → Generate Test Key
7. Copy Key ID and Key Secret (test keys start with rzp_test_)

Add to .env:
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
RAZORPAY_WEBHOOK_SECRET=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

### 6.2 Stripe (International Payments)
**Used for:** USD/EUR/GBP payments for international users
**Free tier:** No monthly fee, 2.9% + 30¢ per transaction

```
Steps:
1. Go to: https://dashboard.stripe.com/register
2. Register with email
3. Dashboard is in test mode by default
4. Developers → API Keys
5. Copy Publishable key (pk_test_...) and Secret key (sk_test_...)
6. Webhooks → Add endpoint:
   URL: https://shesh9094.com/api/v1/payments/stripe/webhook
   Events: payment_intent.succeeded, customer.subscription.created,
           customer.subscription.deleted, invoice.payment_failed
7. Copy webhook signing secret (whsec_...)

Add to .env:
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## MASTER CHECKLIST

Copy this and check off as you register:

```
CRITICAL (must have before any code runs):
[ ] HuggingFace API token
[ ] Gmail App Password
[ ] Google OAuth credentials
[ ] GitHub OAuth credentials

NEWS DATA (needed for articles to appear):
[ ] NewsAPI key
[ ] GNews API key
[ ] The Guardian API key
[ ] New York Times API key
[ ] MediaStack API key

FINANCIAL MODULE:
[ ] Alpha Vantage key
[ ] CoinGecko key
[ ] ExchangeRate-API key

SPORTS MODULE:
[ ] TheSportsDB (key = 3, no signup)
[ ] Football-Data.org key
[ ] CricAPI key

INFRASTRUCTURE:
[ ] Cloudflare account + domain configured
[ ] Cloudflare R2 bucket + keys
[ ] Sentry project (backend)
[ ] Sentry project (frontend)
[ ] UptimeRobot monitor

PAYMENTS (register now, activate after KYC):
[ ] Razorpay account (test keys ready)
[ ] Stripe account (test keys ready)
```

---

## SECURITY RULES (Non-Negotiable)

1. **NEVER commit `.env` files to Git.** Add to `.gitignore` before first commit.
2. **NEVER hardcode any key** in Python or JavaScript source code.
3. **Use test keys in dev**, live keys only on production server.
4. **Rotate keys** if you accidentally expose them (GitHub will warn you automatically).
5. **Use separate keys** for dev and production where services allow it.
6. **Store production keys** in VPS environment only — not in `.env` files checked into Git. Use `export KEY=value` in server's `/etc/environment` or use a secrets manager.

```bash
# Verify your .gitignore has these:
cat .gitignore | grep -E "\.env|secrets"
# Should show:
# .env
# .env.*
# !.env.example
# backend/.env
# frontend/.env.local
# **/secrets.json
```

---

*API Keys Registration Guide — SHESH9094*
*All free tier — zero credit card required for development*
*Last updated: April 25, 2026*
