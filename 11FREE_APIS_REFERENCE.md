# 🆓 SHESH9094 — FREE APIs & SERVICES REFERENCE
## Complete Zero-Cost Infrastructure Guide
### Every API Key, Free Tier Limit, Setup Link & Fallback Strategy

---

> **Critical Rule:** Every single external service in SHESH9094 must have a free tier that is sufficient for GTU evaluation (200 concurrent users, demo traffic). This document is the master reference for all free APIs, their limits, signup links, and fallback strategies when limits are hit.

---

## 📋 MASTER FREE SERVICES TABLE

| Service | Purpose | Free Tier Limit | Signup URL | Monthly Cost |
|---|---|---|---|---|
| HuggingFace Inference API | All AI/ML inference | 30K input chars/month (free tier) | huggingface.co | ₹0 |
| NewsAPI.org | News aggregation | 100 requests/day (developer) | newsapi.org | ₹0 |
| Supabase | PostgreSQL hosting | 500MB DB, 2GB bandwidth | supabase.com | ₹0 |
| Upstash Redis | Redis cache | 10,000 commands/day | upstash.com | ₹0 |
| Vercel | Frontend hosting | 100GB bandwidth/month | vercel.com | ₹0 |
| Railway | Backend hosting | $5 credit/month | railway.app | ~₹400 |
| Cloudflare | CDN + DDoS + SSL | Unlimited on free plan | cloudflare.com | ₹0 |
| Firebase (FCM) | Push notifications | Unlimited on Spark plan | firebase.google.com | ₹0 |
| SendGrid | Transactional email | 100 emails/day | sendgrid.com | ₹0 |
| web3.storage | IPFS/blockchain | 5GB storage | web3.storage | ₹0 |
| Sentry | Error monitoring | 5,000 errors/month | sentry.io | ₹0 |
| GitHub Actions | CI/CD | 2,000 min/month (public repo) | github.com | ₹0 |
| Google OAuth | Social login | Unlimited | console.cloud.google.com | ₹0 |
| GitHub OAuth | Social login | Unlimited | github.com/settings/apps | ₹0 |
| Google reCAPTCHA v3 | Bot protection | 1M assessments/month | google.com/recaptcha | ₹0 |
| Google Cloud Vision | OCR (newspaper scan) | 1,000 units/month | cloud.google.com | ₹0 |
| Twilio | SMS OTP (trial) | $15 trial credit | twilio.com | ₹0 trial |
| UptimeRobot | Uptime monitoring | 50 monitors, 5-min intervals | uptimerobot.com | ₹0 |
| Bonsai Elasticsearch | Elasticsearch hosting | 125MB free sandbox | bonsai.io | ₹0 |
| Plausible (alt: GA4) | Analytics | Unlimited (self-hosted) | plausible.io | ₹0 |

**Total Monthly Cost at GTU Demo Scale: ₹400 (Railway only)**

---

## 🤖 SECTION 1: HUGGINGFACE INFERENCE API (Most Critical)

### Setup
```bash
# 1. Create account: https://huggingface.co/join
# 2. Go to: https://huggingface.co/settings/tokens
# 3. Create token: New token → Name: "shesh9094-prod" → Role: Read → Generate
# 4. Copy token: hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Environment Variable
```env
HUGGINGFACE_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### All Models Used (All Free)

| Model | Task | API Endpoint | Input Limit |
|---|---|---|---|
| facebook/bart-large-cnn | Summarization | /models/facebook/bart-large-cnn | 1024 tokens |
| facebook/bart-large-mnli | Zero-shot classification | /models/facebook/bart-large-mnli | 1024 tokens |
| cardiffnlp/twitter-roberta-base-sentiment-latest | Sentiment/Bias | /models/cardiffnlp/twitter-roberta-base-sentiment-latest | 512 tokens |
| sentence-transformers/all-MiniLM-L6-v2 | Embeddings | /models/sentence-transformers/all-MiniLM-L6-v2 | 256 tokens |
| Helsinki-NLP/opus-mt-en-hi | English→Hindi | /models/Helsinki-NLP/opus-mt-en-hi | 512 tokens |
| Helsinki-NLP/opus-mt-en-ta | English→Tamil | /models/Helsinki-NLP/opus-mt-en-ta | 512 tokens |
| Helsinki-NLP/opus-mt-en-te | English→Telugu | /models/Helsinki-NLP/opus-mt-en-te | 512 tokens |
| Helsinki-NLP/opus-mt-en-bn | English→Bengali | /models/Helsinki-NLP/opus-mt-en-bn | 512 tokens |
| Helsinki-NLP/opus-mt-en-mr | English→Marathi | /models/Helsinki-NLP/opus-mt-en-mr | 512 tokens |
| Helsinki-NLP/opus-mt-en-gu | English→Gujarati | /models/Helsinki-NLP/opus-mt-en-gu | 512 tokens |
| deepset/roberta-base-squad2 | QA / Flashcard gen | /models/deepset/roberta-base-squad2 | 512 tokens |
| nlptown/bert-base-multilingual-uncased-sentiment | Multilingual sentiment | /models/nlptown/bert-base-multilingual-uncased-sentiment | 512 tokens |
| facebook/mms-tts-eng | Text-to-speech (English) | /models/facebook/mms-tts-eng | 500 chars |
| facebook/mms-tts-hin | Text-to-speech (Hindi) | /models/facebook/mms-tts-hin | 500 chars |
| d4data/bias-detection-model | Political bias detection | /models/d4data/bias-detection-model | 512 tokens |

### Python Client Implementation
```python
# backend/app/services/ai/huggingface_client.py
import httpx
import asyncio
import hashlib
from app.core.config import settings
from app.core.redis_client import redis_client

class HuggingFaceClient:
    BASE_URL = "https://api-inference.huggingface.co/models"
    
    def __init__(self):
        self.headers = {"Authorization": f"Bearer {settings.HUGGINGFACE_API_KEY}"}
    
    async def _call_model(self, model_id: str, payload: dict, retries: int = 3) -> dict:
        url = f"{self.BASE_URL}/{model_id}"
        async with httpx.AsyncClient(timeout=30.0) as client:
            for attempt in range(retries):
                try:
                    response = await client.post(url, headers=self.headers, json=payload)
                    if response.status_code == 503:
                        # Model loading — wait and retry
                        await asyncio.sleep(20)
                        continue
                    if response.status_code == 429:
                        # Rate limit — use cached fallback
                        raise RateLimitError("HuggingFace rate limit reached")
                    response.raise_for_status()
                    return response.json()
                except httpx.TimeoutException:
                    if attempt == retries - 1:
                        raise
                    await asyncio.sleep(2 ** attempt)
    
    async def summarize(self, text: str, max_length: int = 200, min_length: int = 50) -> str:
        cache_key = f"hf:summary:{hashlib.md5(f'{text[:100]}{max_length}'.encode()).hexdigest()}"
        
        # Check Redis cache first (24h TTL)
        cached = await redis_client.get(cache_key)
        if cached:
            return cached.decode()
        
        # Truncate to model limit
        text = text[:3000]
        payload = {
            "inputs": text,
            "parameters": {"max_length": max_length, "min_length": min_length, "do_sample": False}
        }
        result = await self._call_model("facebook/bart-large-cnn", payload)
        summary = result[0]["summary_text"]
        
        # Cache for 24 hours
        await redis_client.setex(cache_key, 86400, summary)
        return summary
    
    async def classify_zero_shot(self, text: str, candidate_labels: list[str]) -> dict:
        cache_key = f"hf:classify:{hashlib.md5(text[:100].encode()).hexdigest()}"
        cached = await redis_client.get(cache_key)
        if cached:
            import json
            return json.loads(cached)
        
        payload = {
            "inputs": text[:1000],
            "parameters": {"candidate_labels": candidate_labels}
        }
        result = await self._call_model("facebook/bart-large-mnli", payload)
        await redis_client.setex(cache_key, 3600, __import__('json').dumps(result))
        return result
    
    async def get_embeddings(self, text: str) -> list[float]:
        cache_key = f"hf:embed:{hashlib.md5(text[:100].encode()).hexdigest()}"
        cached = await redis_client.get(cache_key)
        if cached:
            import json
            return json.loads(cached)
        
        payload = {"inputs": text[:512]}
        result = await self._call_model("sentence-transformers/all-MiniLM-L6-v2", payload)
        # Result is nested list — take mean of token embeddings
        embedding = [sum(x) / len(x) for x in zip(*result[0])]
        await redis_client.setex(cache_key, 86400, __import__('json').dumps(embedding))
        return embedding
    
    async def translate(self, text: str, target_lang: str) -> str:
        model_map = {
            "hi": "Helsinki-NLP/opus-mt-en-hi",
            "ta": "Helsinki-NLP/opus-mt-en-ta",
            "te": "Helsinki-NLP/opus-mt-en-te",
            "bn": "Helsinki-NLP/opus-mt-en-bn",
            "mr": "Helsinki-NLP/opus-mt-en-mr",
            "gu": "Helsinki-NLP/opus-mt-en-gu",
        }
        model_id = model_map.get(target_lang, "Helsinki-NLP/opus-mt-en-hi")
        cache_key = f"hf:translate:{target_lang}:{hashlib.md5(text[:100].encode()).hexdigest()}"
        cached = await redis_client.get(cache_key)
        if cached:
            return cached.decode()
        
        payload = {"inputs": text[:512]}
        result = await self._call_model(model_id, payload)
        translation = result[0]["translation_text"]
        await redis_client.setex(cache_key, 604800, translation)  # 7 day cache
        return translation
    
    async def detect_bias(self, text: str) -> dict:
        payload = {"inputs": text[:512]}
        return await self._call_model("d4data/bias-detection-model", payload)
    
    async def answer_question(self, question: str, context: str) -> str:
        payload = {
            "inputs": {"question": question, "context": context[:1000]}
        }
        result = await self._call_model("deepset/roberta-base-squad2", payload)
        return result.get("answer", "")

# Singleton instance
hf_client = HuggingFaceClient()
```

### Rate Limit Strategy
- **Primary:** Always check Redis cache before calling API
- **Cache TTLs:** Summaries: 24h, Embeddings: 24h, Translations: 7 days, Classifications: 1h
- **On 429:** Return cached result if available; else return graceful fallback message
- **Batch processing:** Run AI pipeline in Celery worker, not in request path

---

## 📰 SECTION 2: NEWS APIs (Free Sources)

### 2.1 NewsAPI.org
```bash
# Signup: https://newsapi.org/register
# Free: 100 requests/day, 1 month history, no commercial use
# Important: Register as "Developer" not "Business"
```

```env
NEWSAPI_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

```python
# backend/app/services/news/news_scraper.py
import httpx
from app.core.config import settings

class NewsAPIClient:
    BASE_URL = "https://newsapi.org/v2"
    
    async def get_top_headlines(self, country: str = "in", category: str = None, page_size: int = 20) -> list:
        params = {
            "apiKey": settings.NEWSAPI_KEY,
            "country": country,
            "pageSize": page_size
        }
        if category:
            params["category"] = category
        
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{self.BASE_URL}/top-headlines", params=params)
            data = response.json()
            return data.get("articles", [])
    
    async def search_everything(self, query: str, language: str = "en") -> list:
        params = {
            "apiKey": settings.NEWSAPI_KEY,
            "q": query,
            "language": language,
            "sortBy": "publishedAt",
            "pageSize": 20
        }
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{self.BASE_URL}/everything", params=params)
            return response.json().get("articles", [])
```

### 2.2 Free RSS Feeds (50+ Indian Sources — No API Key Needed)

```python
# backend/app/services/news/rss_scraper.py
# All these are completely free RSS feeds

RSS_FEEDS = {
    # National English
    "the_hindu": "https://www.thehindu.com/feeder/default.rss",
    "indian_express": "https://indianexpress.com/feed/",
    "ndtv": "https://feeds.feedburner.com/ndtvnews-top-stories",
    "times_of_india": "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    "hindustan_times": "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
    "economic_times": "https://economictimes.indiatimes.com/rssfeeds/1977021501.cms",
    "business_standard": "https://www.business-standard.com/rss/home_page_top_stories.rss",
    "mint": "https://www.livemint.com/rss/news",
    "wire": "https://thewire.in/feed",
    "scroll": "https://scroll.in/feed",
    "quint": "https://www.thequint.com/feeds/rss/all.xml",
    "print": "https://theprint.in/feed/",
    
    # Government/Official
    "pib": "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
    "doordarshan": "https://www.newsonair.com/Home/news-rss",
    "rstv": "https://rstv.nic.in/rss.xml",
    
    # Regional Hindi
    "dainik_jagran": "https://www.jagran.com/rss/news-national.xml",
    "dainik_bhaskar": "https://www.bhaskar.com/rss-feed/1061/",
    "amar_ujala": "https://www.amarujala.com/rss/breaking-news.xml",
    "navbharat_times": "https://navbharattimes.indiatimes.com/rssfeedstopstories.cms",
    
    # Regional Gujarati
    "divya_bhaskar": "https://www.divyabhaskar.co.in/rss-feed/1217/",
    "gujarat_samachar": "https://gujaratsamachar.com/feed",
    "sandesh": "https://sandesh.com/feed/",
    
    # Regional Tamil/Telugu/Bengali/Malayalam
    "dinamani": "https://www.dinamani.com/feeds/?p=6&sm=1&c=1",
    "eenadu": "https://www.eenadu.net/feeds/telugu-news.xml",
    "anandabazar": "https://www.anandabazar.com/feeds/rss/home-page-top-stories",
    "mathrubhumi": "https://www.mathrubhumi.com/rss/news.xml",
    
    # Science/Tech
    "science_daily": "https://www.sciencedaily.com/rss/all.xml",
    "tech_crunch": "https://techcrunch.com/feed/",
    
    # International
    "bbc_world": "http://feeds.bbci.co.uk/news/world/rss.xml",
    "reuters": "https://feeds.reuters.com/reuters/topNews",
    "al_jazeera": "https://www.aljazeera.com/xml/rss/all.xml",
    
    # UPSC-specific
    "insights_upsc": "https://www.insightsonindia.com/feed/",
    "drishti_ias": "https://www.drishtiias.com/feeds/current-affairs",
    "forumias": "https://forumias.com/feed/",
}
```

### 2.3 GNews API (Alternative — 100 requests/day free)
```env
GNEWS_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# Signup: https://gnews.io/
```

---

## 🗄️ SECTION 3: DATABASE SERVICES

### 3.1 Supabase (PostgreSQL — Free)
```bash
# Signup: https://supabase.com
# Free tier: 500MB database, 2GB bandwidth, 50MB file storage
# Includes: PostgreSQL 15, Row Level Security, Realtime, Storage
```

```env
DATABASE_URL=postgresql+asyncpg://postgres:[password]@db.[project-ref].supabase.co:5432/postgres
SUPABASE_URL=https://[project-ref].supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # KEEP SECRET — never expose to frontend
```

```python
# backend/app/core/database.py
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,  # Important: avoids stale connection errors
    echo=False
)

AsyncSessionLocal = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
```

### 3.2 Upstash Redis (Free)
```bash
# Signup: https://upstash.com
# Free tier: 10,000 commands/day, 256MB max data
# REST API available (no TCP needed — works in serverless)
```

```env
UPSTASH_REDIS_REST_URL=https://[region]-[name].upstash.io
UPSTASH_REDIS_REST_TOKEN=xxxxxxxxxx
# OR traditional Redis URL:
REDIS_URL=rediss://default:[password]@[region]-[name].upstash.io:6379
```

```python
# backend/app/core/redis_client.py
import redis.asyncio as redis
from app.core.config import settings

redis_client = redis.from_url(
    settings.REDIS_URL,
    encoding="utf-8",
    decode_responses=False,
    ssl=True,  # Upstash requires SSL
    socket_connect_timeout=5,
    retry_on_timeout=True
)

async def get_cached(key: str) -> str | None:
    return await redis_client.get(key)

async def set_cached(key: str, value: str, ttl: int = 3600) -> None:
    await redis_client.setex(key, ttl, value)
```

### 3.3 Bonsai Elasticsearch (Free Sandbox)
```bash
# Signup: https://bonsai.io
# Free tier: 125MB storage, 1 shard, Elasticsearch 8.x
# Good enough for: 50,000 articles indexed
```

```env
ELASTICSEARCH_URL=https://[user]:[password]@[cluster].bonsaisearch.net:443
```

```python
# backend/app/core/elastic_client.py
from elasticsearch import AsyncElasticsearch
from app.core.config import settings

es_client = AsyncElasticsearch(
    [settings.ELASTICSEARCH_URL],
    verify_certs=True,
    ssl_show_warn=False
)

# Article index mapping with dense_vector for semantic search
ARTICLE_INDEX_MAPPING = {
    "mappings": {
        "properties": {
            "title": {"type": "text", "analyzer": "standard"},
            "body": {"type": "text", "analyzer": "standard"},
            "source": {"type": "keyword"},
            "category": {"type": "keyword"},
            "published_at": {"type": "date"},
            "credibility_score": {"type": "float"},
            "language": {"type": "keyword"},
            "embedding": {
                "type": "dense_vector",
                "dims": 384,
                "index": True,
                "similarity": "cosine"
            }
        }
    }
}
```

---

## ☁️ SECTION 4: INFRASTRUCTURE SERVICES

### 4.1 Vercel (Frontend Hosting)
```bash
# Signup: https://vercel.com
# Free Hobby plan: 100GB bandwidth, unlimited personal projects
# Auto-deploys from GitHub on every push to main
```

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{"source": "/(.*)", "destination": "/index.html"}],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {"key": "X-Content-Type-Options", "value": "nosniff"},
        {"key": "X-Frame-Options", "value": "DENY"},
        {"key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://shesh9094-api.railway.app wss://shesh9094-api.railway.app"}
      ]
    }
  ]
}
```

### 4.2 Railway (Backend Hosting — ~₹400/month)
```bash
# Signup: https://railway.app
# $5/month free credit — enough for small backend
# Supports: Docker, GitHub deploy, env vars, health checks
```

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN python -m spacy download en_core_web_sm

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
```

```yaml
# railway.toml
[build]
builder = "DOCKERFILE"

[deploy]
startCommand = "uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 2"
healthcheckPath = "/health"
healthcheckTimeout = 300
restartPolicyType = "ON_FAILURE"
```

### 4.3 Cloudflare (CDN + DDoS + SSL)
```bash
# Signup: https://cloudflare.com
# Free plan: Unlimited CDN bandwidth, DDoS mitigation, SSL, WAF (limited)
# Setup: Point your domain's nameservers to Cloudflare
```

Cloudflare Page Rules (Free — 3 rules):
- Rule 1: `*.shesh9094.in/api/*` → Cache Level: Bypass (API responses not cached at CDN)
- Rule 2: `*.shesh9094.in/assets/*` → Cache Level: Cache Everything, Edge TTL: 1 month
- Rule 3: `*.shesh9094.in/*` → Always Use HTTPS

---

## 🔔 SECTION 5: NOTIFICATION & EMAIL

### 5.1 Firebase Cloud Messaging (Push Notifications)
```bash
# Signup: https://firebase.google.com
# Spark plan (free): Unlimited FCM messages, 1GB Firestore, 10GB storage
```

```env
FIREBASE_PROJECT_ID=shesh9094-prod
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
# Download credentials: Firebase Console → Project Settings → Service Accounts → Generate new private key
```

```python
# backend/app/services/notification_service.py
import firebase_admin
from firebase_admin import credentials, messaging

cred = credentials.Certificate("firebase-credentials.json")
firebase_admin.initialize_app(cred)

async def send_push_notification(token: str, title: str, body: str, data: dict = None):
    message = messaging.Message(
        notification=messaging.Notification(title=title, body=body),
        data=data or {},
        token=token,
        android=messaging.AndroidConfig(priority="high"),
        apns=messaging.APNSConfig(
            payload=messaging.APNSPayload(
                aps=messaging.Aps(sound="default")
            )
        )
    )
    try:
        response = messaging.send(message)
        return {"success": True, "message_id": response}
    except messaging.UnregisteredError:
        # Token expired — remove from DB
        return {"success": False, "error": "token_expired"}
```

### 5.2 SendGrid (Email — 100/day free)
```bash
# Signup: https://sendgrid.com
# Free: 100 emails/day forever (no credit card needed for initial)
```

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FROM_EMAIL=noreply@shesh9094.in
```

```python
# backend/app/services/email_service.py
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

async def send_otp_email(to_email: str, otp: str, name: str):
    message = Mail(
        from_email="noreply@shesh9094.in",
        to_emails=to_email,
        subject="Your SHESH9094 Verification Code",
        html_content=f"""
        <div style="font-family: Inter, sans-serif; padding: 40px; background: #f9fafb;">
            <h2>Hi {name},</h2>
            <p>Your verification code for SHESH9094:</p>
            <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; 
                        color: #3B82F6; padding: 20px; background: #EFF6FF; 
                        border-radius: 8px; text-align: center;">
                {otp}
            </div>
            <p>This code expires in 10 minutes.</p>
            <p style="color: #6B7280; font-size: 12px;">
                If you didn't request this, please ignore this email.
            </p>
        </div>
        """
    )
    sg = SendGridAPIClient(api_key=settings.SENDGRID_API_KEY)
    sg.send(message)
```

---

## 🔗 SECTION 6: BLOCKCHAIN & WEB3

### 6.1 web3.storage (IPFS — 5GB Free)
```bash
# Signup: https://web3.storage
# Free: 5GB storage → enough for 50M+ verification hashes
# Each hash: ~100 bytes → 5GB = 50 million records
```

```env
WEB3_STORAGE_TOKEN=eyJhbGciOiJFZERTQS...
```

```python
# backend/app/services/blockchain_service.py
import httpx
import hashlib
import json
from datetime import datetime

async def record_source_verification(article_id: str, source_url: str, 
                                     verification_result: str, fact_check_score: float):
    """Record source verification event on IPFS via web3.storage"""
    
    # Create verification record
    record = {
        "article_id": article_id,
        "source_url": source_url,
        "verification_result": verification_result,  # "verified", "disputed", "false"
        "fact_check_score": fact_check_score,
        "timestamp": datetime.utcnow().isoformat(),
        "platform": "shesh9094"
    }
    
    # Compute hash
    record_str = json.dumps(record, sort_keys=True)
    record_hash = hashlib.sha256(record_str.encode()).hexdigest()
    
    # Upload to IPFS via web3.storage
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://api.web3.storage/upload",
            headers={
                "Authorization": f"Bearer {settings.WEB3_STORAGE_TOKEN}",
                "Content-Type": "application/json"
            },
            content=record_str.encode()
        )
        ipfs_cid = response.json().get("cid")
    
    return {
        "hash": record_hash,
        "ipfs_cid": ipfs_cid,
        "ipfs_url": f"https://{ipfs_cid}.ipfs.w3s.link"
    }
```

---

## 🔐 SECTION 7: AUTHENTICATION (Free OAuth)

### 7.1 Google OAuth 2.0
```bash
# Setup: https://console.cloud.google.com
# 1. Create project: "shesh9094"
# 2. Enable: Google+ API, Google Identity
# 3. OAuth consent screen: External, add test users
# 4. Create credentials: OAuth 2.0 Client ID → Web Application
# 5. Authorized redirect URIs: http://localhost:5173/auth/google/callback
#                              https://shesh9094.vercel.app/auth/google/callback
```

```env
GOOGLE_CLIENT_ID=xxxxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 7.2 GitHub OAuth
```bash
# Setup: https://github.com/settings/developers → New OAuth App
# Homepage URL: https://shesh9094.vercel.app
# Authorization callback URL: https://shesh9094.vercel.app/auth/github/callback
```

```env
GITHUB_CLIENT_ID=xxxxxxxxxxxxxxxx
GITHUB_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 7.3 Google reCAPTCHA v3
```bash
# Setup: https://www.google.com/recaptcha/admin/create
# Type: Score-based (v3)
# Domains: localhost, shesh9094.vercel.app, shesh9094.in
```

```env
RECAPTCHA_SITE_KEY=6Lxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   # Frontend
RECAPTCHA_SECRET_KEY=6Lxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  # Backend
```

---

## 🔭 SECTION 8: MONITORING & ANALYTICS

### 8.1 Sentry (Error Monitoring — Free)
```bash
# Signup: https://sentry.io
# Free: 5,000 errors/month, 1 user, 14-day event retention
```

```env
SENTRY_DSN=https://xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx@oxxxxxxx.ingest.sentry.io/xxxxxxx
```

```python
# backend/app/main.py
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration
from sentry_sdk.integrations.sqlalchemy import SqlalchemyIntegration

sentry_sdk.init(
    dsn=settings.SENTRY_DSN,
    integrations=[FastApiIntegration(), SqlalchemyIntegration()],
    traces_sample_rate=0.1,  # 10% performance sampling
    environment=settings.ENVIRONMENT,
    release=settings.APP_VERSION
)
```

```typescript
// frontend/src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 0.1,
  environment: import.meta.env.MODE,
});
```

### 8.2 UptimeRobot (Uptime Monitoring — Free)
```bash
# Signup: https://uptimerobot.com
# Free: 50 monitors, 5-minute intervals
```
Monitors to create:
1. `https://shesh9094.vercel.app` — HTTP(S) monitor
2. `https://shesh9094-api.railway.app/health` — HTTP(S) monitor
3. `https://shesh9094-api.railway.app/docs` — HTTP(S) monitor (API alive check)

---

## 🖼️ SECTION 9: OCR & VISION

### 9.1 Google Cloud Vision API (OCR — 1000 free/month)
```bash
# Setup: https://console.cloud.google.com → Enable Vision API
# Free: 1,000 units/month for OCR (TEXT_DETECTION)
# Perfect for: newspaper scanning feature
```

```env
GOOGLE_CLOUD_VISION_API_KEY=AIzaSy-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

```python
# backend/app/services/ocr_service.py
import httpx
import base64

async def extract_text_from_image(image_bytes: bytes) -> str:
    """Extract text from newspaper image using Google Cloud Vision"""
    
    image_b64 = base64.b64encode(image_bytes).decode()
    
    payload = {
        "requests": [{
            "image": {"content": image_b64},
            "features": [{"type": "DOCUMENT_TEXT_DETECTION"}],
            "imageContext": {"languageHints": ["en", "hi", "gu", "ta", "te", "bn", "mr"]}
        }]
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"https://vision.googleapis.com/v1/images:annotate?key={settings.GOOGLE_CLOUD_VISION_API_KEY}",
            json=payload
        )
        result = response.json()
        
    full_text = result["responses"][0].get("fullTextAnnotation", {}).get("text", "")
    return full_text
```

---

## 📋 SECTION 10: COMPLETE .ENV TEMPLATE

```env
# ============================================
# SHESH9094 — COMPLETE ENVIRONMENT VARIABLES
# Copy to .env and fill in all values
# NEVER commit this file to git
# ============================================

# Application
APP_NAME=SHESH9094
APP_VERSION=0.10.0
ENVIRONMENT=development  # development | staging | production
DEBUG=True
SECRET_KEY=your-super-secret-key-minimum-32-chars-change-this

# Database (Supabase Free)
DATABASE_URL=postgresql+asyncpg://postgres:[password]@db.[ref].supabase.co:5432/postgres

# Cache (Upstash Redis Free)
REDIS_URL=rediss://default:[password]@[region]-[name].upstash.io:6379

# Search (Bonsai Free)
ELASTICSEARCH_URL=https://[user]:[pass]@[cluster].bonsaisearch.net:443

# AI/ML (HuggingFace Free)
HUGGINGFACE_API_KEY=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# News (Free)
NEWSAPI_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GNEWS_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  # optional backup

# Auth
JWT_SECRET_KEY=your-jwt-secret-key-rs256
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# OAuth (Free)
GOOGLE_CLIENT_ID=xxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxx
GITHUB_CLIENT_ID=xxxxxxxxxxxxxxxx
GITHUB_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# reCAPTCHA (Free)
RECAPTCHA_SECRET_KEY=6Lxxxxxxxxxxxxxxxxxxxxxxxxx

# Email (SendGrid Free — 100/day)
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FROM_EMAIL=noreply@shesh9094.in

# Push Notifications (Firebase Free)
FIREBASE_PROJECT_ID=shesh9094-prod
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json

# Blockchain/IPFS (web3.storage Free — 5GB)
WEB3_STORAGE_TOKEN=eyJhbGciOiJFZERTQS...

# OCR (Google Cloud Vision Free — 1000/month)
GOOGLE_CLOUD_VISION_API_KEY=AIzaSy-xxxxxxxxx

# Monitoring (Sentry Free)
SENTRY_DSN=https://xxxxx@oxxxxx.ingest.sentry.io/xxxxx

# CORS
ALLOWED_ORIGINS=http://localhost:5173,https://shesh9094.vercel.app

# Celery
CELERY_BROKER_URL=rediss://default:[password]@[region]-[name].upstash.io:6379/0
CELERY_RESULT_BACKEND=rediss://default:[password]@[region]-[name].upstash.io:6379/1
```

---

## ⚠️ FALLBACK STRATEGY WHEN FREE LIMITS HIT

| Service | Limit | Fallback |
|---|---|---|
| HuggingFace API 429 | Rate limit | Serve cached response from Redis; queue request for retry |
| NewsAPI 100/day | Daily reset | Switch to RSS feeds (unlimited, always available) |
| Supabase 500MB | Disk full | Archive old articles to Supabase Storage (2GB free) |
| Upstash 10K/day | Daily reset | Reduce cache TTLs; only cache highest-traffic endpoints |
| Firebase FCM | Unlimited | No fallback needed |
| SendGrid 100/day | Daily limit | Queue emails; send next day; use OTP via backup (TOTP) |
| Google Vision 1K/month | Monthly reset | Disable OCR feature; show "upgrade to enable" message |
| Bonsai 125MB | Disk full | Delete old article embeddings (keep 30-day window) |

---

*Document Version: 1.0*
*SHESH9094 — GTU Final Year Major Project*
*All services verified free as of April 2026*
