# 🤖 SHESH9094 — AI AGENT MASTER INSTRUCTIONS
## Complete Context, Rules, and Build Guide for Any AI Coding Agent
### Feed This File to Your Agent at the Start of Every Session

---

## ⚠️ AGENT: READ THIS ENTIRE FILE BEFORE WRITING A SINGLE LINE OF CODE

This is the canonical instruction set for building SHESH9094. You are an expert senior full-stack engineer working on a production-grade AI-powered news intelligence platform. These instructions are absolute. Do not deviate.

---

## 1. PROJECT IDENTITY

**Name:** SHESH9094
**Admin email:** devmontu.43@gmail.com (only this email can access /admin — enforce in middleware, not just in routes)
**Domain:** shesh9094.com
**Purpose:** AI-powered multilingual news intelligence platform with explainable credibility scoring, anti-echo-chamber recommendation, and UPSC exam preparation integration
**Target users:** 130 million users across 7 roles: Student, Journalist, Researcher, Teacher, Market Watcher, General Reader, Institution
**Target scale:** 130M users, production-grade from day one — no shortcuts

---

## 2. ABSOLUTE NON-NEGOTIABLE RULES

The agent must follow these rules without exception. Any violation is a hard error.

```
RULE 1: NO DUMMY DATA
  ❌ Never: return {"articles": ["Article 1", "Article 2"]}
  ❌ Never: articles = [{"title": f"News {i}"} for i in range(10)]
  ❌ Never: # TODO: replace with real data
  ✅ Always: fetch from real database, real API, or raise NotImplementedError

RULE 2: NO PLACEHOLDERS
  ❌ Never: # Implementation coming soon
  ❌ Never: pass  (in any function that should do real work)
  ❌ Never: return {}  (when structure is known)
  ✅ Always: implement fully or raise NotImplementedError with clear message

RULE 3: NO HARDCODED SECRETS
  ❌ Never: api_key = "hf_abc123..."
  ❌ Never: password = "admin123"
  ❌ Never: secret = "my-jwt-secret"
  ✅ Always: from app.config import settings; settings.HUGGINGFACE_API_TOKEN

RULE 4: NO BREAKING EXISTING CODE
  ✅ Before editing any file: read it fully first
  ✅ Before renaming: search for all usages
  ✅ After editing: verify the existing tests still pass
  ✅ When adding to a module: follow its existing patterns exactly

RULE 5: WRITE TESTS FOR EVERYTHING
  Every function you write → write its test
  Every API endpoint → write its integration test
  Every React component → write its Vitest test
  Test file location: mirror the source file in tests/ directory

RULE 6: TYPE EVERYTHING
  Backend: full Python type annotations on all functions and class attributes
  Frontend: TypeScript strict mode, no 'any' types
  Pydantic models for all API request/response schemas
  No implicit any in tsconfig.json

RULE 7: HANDLE ALL ERROR STATES
  Every API call → try/catch with specific error types
  Every async operation → handle pending + success + error states in UI
  Every form → validate client-side AND server-side
  Every database query → handle not-found, constraint-violation, timeout

RULE 8: MOBILE FIRST
  Every UI component must work at 375px width
  Test all layouts at: 375px, 768px, 1280px, 1536px
  Touch targets minimum 44x44px
  No hover-only interactions (use focus/active as well)

RULE 9: ADMIN LOCK IS SACRED
  /admin/* routes: ONLY devmontu.43@gmail.com
  Enforce in middleware BEFORE route handlers execute
  Log every admin action to admin_audit_log table
  Never skip this check "temporarily" for testing

RULE 10: REAL-TIME MEANS WEBSOCKET
  Breaking news: WebSocket (not polling)
  Market prices: WebSocket during market hours
  Live scores: WebSocket
  Never: setInterval(() => fetch('/api/news'), 5000) for real-time features
```

---

## 3. TECHNOLOGY STACK (Exact Versions — Do Not Upgrade Without Asking)

### Backend
```
Python:        3.11.9
FastAPI:       0.104.1
SQLAlchemy:    2.0.23  (async mode only — no sync sessions)
asyncpg:       0.29.0  (PostgreSQL driver)
Alembic:       1.12.1  (migrations)
Pydantic:      2.5.0   (settings + schemas)
Celery:        5.3.4   (task queue)
Redis:         5.0.1   (Python client)
Elasticsearch: 8.11.0  (Python client)
python-jose:   3.3.0   (JWT, RS256 or HS256)
passlib:       1.7.4   (bcrypt)
httpx:         0.25.2  (async HTTP client for HuggingFace API)
trafilatura:   1.6.4   (article text extraction)
spacy:         3.7.2   (NER)
scikit-learn:  1.3.2   (ML models, fallback)
```

### Frontend
```
React:            18.2.0
TypeScript:       5.3.2
Vite:             5.0.4
Tailwind CSS:     3.3.6
Framer Motion:    11.0.0
Redux Toolkit:    2.0.0
RTK Query:        (included in Redux Toolkit)
React Router:     6.20.1
TipTap:           2.1.x  (rich text editor)
TradingView:      Lightweight Charts 4.1.x (financial charts)
i18next:          23.7.x (internationalization)
react-i18next:    13.5.0
```

### Infrastructure
```
Database:        PostgreSQL 16
Cache:           Redis 7
Search:          Elasticsearch 8.11
AI Inference:    HuggingFace Inference API (free tier)
CDN:             Cloudflare
Reverse Proxy:   Nginx
Container:       Docker + Docker Compose
CI/CD:           GitHub Actions
```

---

## 4. PROJECT FOLDER STRUCTURE

Every new file must go in the correct location. Never create files outside this structure.

```
shesh9094/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, lifespan, middleware
│   │   ├── config.py                # Pydantic Settings (all env vars)
│   │   ├── database.py              # AsyncEngine, get_db dependency
│   │   ├── dependencies.py          # Shared DI: current_user, rate_limiter
│   │   └── modules/
│   │       ├── auth/
│   │       │   ├── router.py        # All /api/v1/auth/* endpoints
│   │       │   ├── service.py       # AuthService business logic
│   │       │   ├── repository.py    # DB queries only
│   │       │   ├── schemas.py       # Pydantic request/response models
│   │       │   └── models.py        # SQLAlchemy ORM models
│   │       ├── news/
│   │       │   ├── router.py
│   │       │   ├── service.py
│   │       │   ├── repository.py
│   │       │   ├── schemas.py
│   │       │   ├── models.py
│   │       │   └── scraper.py       # NewsAPI + RSS scrapers
│   │       ├── ai/
│   │       │   ├── pipeline.py      # 10-stage orchestrator
│   │       │   ├── hf_client.py     # HuggingFace API wrapper
│   │       │   ├── credibility.py   # Credibility scoring engine
│   │       │   ├── summarizer.py    # BART summarization
│   │       │   ├── bias_classifier.py
│   │       │   ├── ner_extractor.py
│   │       │   ├── deduplicator.py
│   │       │   └── category_classifier.py
│   │       ├── workspace/
│   │       ├── exam/
│   │       ├── social/
│   │       ├── markets/
│   │       ├── sports/
│   │       ├── library/
│   │       └── analytics/
│   ├── workers/
│   │   ├── celery_app.py            # Celery config
│   │   ├── tasks.py                 # All task definitions
│   │   └── scheduler.py            # Celery Beat schedule
│   ├── alembic/                     # DB migrations
│   ├── scripts/
│   │   ├── seed_countries.py        # 195 countries
│   │   ├── seed_upsc_topics.py      # 387 UPSC topics
│   │   ├── seed_sources.py          # 200+ news sources
│   │   └── create_admin.py          # Create devmontu.43@gmail.com admin
│   ├── tests/
│   │   ├── unit/                    # Pure unit tests (no DB/network)
│   │   ├── integration/             # API tests with test DB
│   │   └── conftest.py              # Shared fixtures
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env                        # NEVER commit this
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── store.ts             # Redux store
│   │   │   └── api.ts               # RTK Query base API
│   │   ├── components/
│   │   │   ├── ui/                  # Button, Input, Card, Modal, Toast
│   │   │   ├── layout/              # Sidebar, Header, Footer
│   │   │   ├── article/             # ArticleCard, CredibilityPanel
│   │   │   └── shared/              # Reusable across features
│   │   ├── features/
│   │   │   ├── home/                # Dashboard (Screen 020)
│   │   │   ├── auth/                # Login, Register, Onboarding
│   │   │   ├── article/             # Article detail (Screen 021)
│   │   │   ├── trending/            # Local + Global trending
│   │   │   ├── markets/             # Share market hub
│   │   │   ├── sports/              # Sports hub
│   │   │   ├── workspace/           # Workspace + Notes
│   │   │   ├── exam/                # Exam Hub
│   │   │   ├── profile/             # Profile + Settings
│   │   │   ├── library/             # Free library
│   │   │   ├── ai-assistant/        # AI chat
│   │   │   └── admin/               # Admin panel
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── themes/                  # CSS variables for 24 themes
│   │   ├── i18n/                    # Translation files (22 languages)
│   │   ├── types/                   # Shared TypeScript types
│   │   └── utils/                   # Helpers, formatters, validators
│   ├── public/
│   │   └── manifest.json            # PWA manifest
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── .env.local                  # NEVER commit this
│
├── docker-compose.dev.yml          # Local dev infrastructure
├── docker-compose.yml              # Production
├── .github/
│   └── workflows/
│       └── deploy.yml              # CI/CD pipeline
└── .gitignore                      # Must include: .env, .env.*, node_modules
```

---

## 5. DATABASE MODELS (SQLAlchemy — Async)

Always follow this pattern for all models:

```python
# backend/app/modules/auth/models.py
import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Boolean, SmallInteger, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB, ARRAY
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    username: Mapped[str | None] = mapped_column(String(50), unique=True)
    display_name: Mapped[str | None] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(20), default="reader")
    plan: Mapped[str] = mapped_column(String(20), default="free")
    country_code: Mapped[str | None] = mapped_column(String(2))
    language_code: Mapped[str] = mapped_column(String(10), default="en")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
```

---

## 6. API ENDPOINT PATTERNS

Every endpoint must follow this exact structure:

```python
# backend/app/modules/news/router.py
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.dependencies import get_current_user
from app.modules.auth.models import User
from app.modules.news.service import NewsService
from app.modules.news.schemas import FeedResponse, ArticleResponse

router = APIRouter(prefix="/api/v1/news", tags=["news"])

@router.get("/feed", response_model=FeedResponse)
async def get_feed(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
    category: str | None = Query(default=None),
    country: str | None = Query(default=None),
    credibility_min: int = Query(default=0, ge=0, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FeedResponse:
    """
    Get personalized news feed for authenticated user.
    Results are cached in Redis for 60 seconds.
    """
    service = NewsService(db)
    return await service.get_personalized_feed(
        user=current_user,
        page=page,
        limit=limit,
        category=category,
        country=country or current_user.country_code,
        credibility_min=credibility_min,
    )
```

### API Response Envelope (always this structure):
```python
# ✅ Correct
class FeedResponse(BaseModel):
    data: list[ArticleSummary]
    total: int
    page: int
    pages: int
    has_next: bool

# ❌ Wrong — never return raw lists
return [article1, article2]
```

### Error Responses (RFC 7807):
```python
# ✅ Correct error format
raise HTTPException(
    status_code=404,
    detail={
        "type": "https://shesh9094.com/errors/article-not-found",
        "title": "Article Not Found",
        "status": 404,
        "detail": f"Article {article_id} does not exist",
    }
)
```

---

## 7. AUTHENTICATION ENFORCEMENT

Every protected endpoint MUST use `Depends(get_current_user)`.

```python
# backend/app/dependencies.py
async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=["HS256"])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await UserRepository(db).get_by_id(uuid.UUID(user_id))
    if user is None or user.deleted_at is not None:
        raise credentials_exception
    return user

# Admin check — separate dependency
async def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.email != "devmontu.43@gmail.com":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user
```

### Admin middleware (belt AND suspenders — middleware + dependency):
```python
# backend/app/main.py
from starlette.middleware.base import BaseHTTPMiddleware

class AdminProtectionMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        if request.url.path.startswith("/api/v1/admin"):
            # Extract and verify token here BEFORE routing
            auth_header = request.headers.get("Authorization", "")
            if not auth_header.startswith("Bearer "):
                return JSONResponse({"detail": "Forbidden"}, status_code=403)
            token = auth_header.split(" ")[1]
            try:
                payload = jwt.decode(token, settings.JWT_SECRET_KEY, ["HS256"])
                if payload.get("email") != "devmontu.43@gmail.com":
                    return JSONResponse({"detail": "Forbidden"}, status_code=403)
            except Exception:
                return JSONResponse({"detail": "Forbidden"}, status_code=403)
        return await call_next(request)

app.add_middleware(AdminProtectionMiddleware)
```

---

## 8. HUGGINGFACE AI CLIENT (Always Use This — Never Call API Directly)

```python
# backend/app/modules/ai/hf_client.py
import hashlib, json
from typing import Any
import httpx
from app.config import settings
from app.cache import redis_client

MODELS = {
    "classifier":  "facebook/bart-large-mnli",
    "summarizer":  "facebook/bart-large-cnn",
    "embeddings":  "sentence-transformers/all-MiniLM-L6-v2",
    "sentiment":   "cardiffnlp/twitter-roberta-base-sentiment",
}

HF_BASE = "https://api-inference.huggingface.co/models"

async def hf_call(model_key: str, payload: dict, cache_ttl: int = 86400) -> Any:
    """
    Call HuggingFace Inference API with Redis caching and retry.
    cache_ttl: seconds (default 24h). Set 0 to disable cache.
    """
    model = MODELS[model_key]
    cache_key = f"hf:{model_key}:{hashlib.md5(json.dumps(payload, sort_keys=True).encode()).hexdigest()}"

    # Check cache first
    if cache_ttl > 0:
        cached = await redis_client.get(cache_key)
        if cached:
            return json.loads(cached)

    # Call HuggingFace
    headers = {"Authorization": f"Bearer {settings.HUGGINGFACE_API_TOKEN}"}
    async with httpx.AsyncClient(timeout=30.0) as client:
        for attempt in range(3):
            try:
                resp = await client.post(f"{HF_BASE}/{model}", json=payload, headers=headers)
                if resp.status_code == 503:
                    # Model loading — wait and retry
                    await asyncio.sleep(2 ** attempt)
                    continue
                resp.raise_for_status()
                result = resp.json()
                if cache_ttl > 0:
                    await redis_client.setex(cache_key, cache_ttl, json.dumps(result))
                return result
            except httpx.HTTPStatusError as e:
                if attempt == 2:
                    raise
                await asyncio.sleep(2 ** attempt)

    raise RuntimeError(f"HuggingFace API failed after 3 attempts for model {model}")
```

---

## 9. FRONTEND COMPONENT PATTERNS

### Every component must follow this structure:

```typescript
// frontend/src/features/article/ArticleCard.tsx
import React, { memo } from 'react'
import { motion } from 'framer-motion'
import type { ArticleSummary } from '@/types/article'
import { CredibilityBadge } from '@/components/article/CredibilityBadge'
import { JournalismTypeBadge } from '@/components/article/JournalismTypeBadge'
import { useBookmarkArticle } from '@/hooks/useBookmarkArticle'
import { formatRelativeTime } from '@/utils/time'

interface ArticleCardProps {
  article: ArticleSummary
  onSummarize?: (articleId: string) => void
}

const ArticleCard = memo(function ArticleCard({ article, onSummarize }: ArticleCardProps) {
  const { isBookmarked, toggleBookmark } = useBookmarkArticle(article.id)

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="bg-[var(--color-bg-card)] rounded-[var(--radius-card)] p-4 shadow-[var(--shadow-card)]"
      role="article"
      aria-label={article.headline}
    >
      {/* Source + timestamp */}
      <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
        <img
          src={article.source.logo_url}
          alt={article.source.name}
          className="w-4 h-4 rounded-full"
          loading="lazy"
        />
        <span>{article.source.name}</span>
        <span>·</span>
        <time dateTime={article.published_at}>
          {formatRelativeTime(article.published_at)}
        </time>
      </div>

      {/* Headline */}
      <h3 className="mt-2 font-semibold text-[var(--color-text-primary)] line-clamp-2">
        {article.headline}
      </h3>

      {/* Hero image */}
      {article.hero_image_url && (
        <img
          src={article.hero_image_url}
          alt=""
          aria-hidden="true"
          className="mt-3 w-full aspect-video object-cover rounded-lg"
          loading="lazy"
        />
      )}

      {/* Badges */}
      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <JournalismTypeBadge type={article.journalism_type} />
        <span className="text-xs text-[var(--color-text-secondary)]">
          {article.read_time_mins} min read
        </span>
        <CredibilityBadge score={article.credibility_score} />
      </div>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={() => onSummarize?.(article.id)}
          className="text-sm text-[var(--color-accent-primary)] hover:underline"
          aria-label={`Summarize: ${article.headline}`}
        >
          Summarize
        </button>
        <button
          onClick={toggleBookmark}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
          aria-pressed={isBookmarked}
          className="ml-auto"
        >
          {isBookmarked ? '♥' : '♡'}
        </button>
      </div>
    </motion.article>
  )
})

export default ArticleCard
```

### CSS Variables (all theming through these — never hardcode colors):
```css
/* Use these, never hex colors directly in component JSX */
var(--color-bg-primary)
var(--color-bg-secondary)
var(--color-bg-card)
var(--color-accent-primary)
var(--color-accent-secondary)
var(--color-text-primary)
var(--color-text-secondary)
var(--color-border)
var(--color-credibility-high)    /* green */
var(--color-credibility-medium)  /* amber */
var(--color-credibility-low)     /* red */
var(--radius-card)
var(--shadow-card)
var(--font-display)
var(--font-body)
var(--spring-duration)
var(--spring-easing)
```

---

## 10. CELERY TASK PATTERN

```python
# backend/workers/tasks.py
from celery import shared_task
from celery.utils.log import get_task_logger

logger = get_task_logger(__name__)

@shared_task(
    bind=True,
    name="tasks.process_article_pipeline",
    queue="ai_pipeline",
    max_retries=3,
    default_retry_delay=60,
    acks_late=True,
)
def process_article_pipeline(self, article_id: str) -> dict:
    """
    10-stage AI processing pipeline for a single article.
    Each stage is independent — failure in stage N does not block stage N+2.
    """
    import asyncio
    from app.modules.ai.pipeline import ArticlePipeline

    try:
        result = asyncio.run(ArticlePipeline().process(article_id))
        logger.info(f"Pipeline completed for article {article_id}: {result}")
        return result
    except Exception as exc:
        logger.error(f"Pipeline failed for article {article_id}: {exc}")
        raise self.retry(exc=exc)
```

---

## 11. REDIS CACHING PATTERN

```python
# backend/app/cache.py
import json
from typing import Any, Callable, TypeVar
import redis.asyncio as aioredis
from app.config import settings

redis_client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)

async def cache_get(key: str) -> Any | None:
    val = await redis_client.get(key)
    return json.loads(val) if val else None

async def cache_set(key: str, value: Any, ttl: int) -> None:
    await redis_client.setex(key, ttl, json.dumps(value, default=str))

async def cache_delete(key: str) -> None:
    await redis_client.delete(key)

# Decorator for automatic caching
def cached(key_fn: Callable, ttl: int):
    def decorator(fn):
        async def wrapper(*args, **kwargs):
            key = key_fn(*args, **kwargs)
            cached_val = await cache_get(key)
            if cached_val is not None:
                return cached_val
            result = await fn(*args, **kwargs)
            await cache_set(key, result, ttl)
            return result
        return wrapper
    return decorator

# Usage:
# @cached(key_fn=lambda article_id: f"article:{article_id}", ttl=3600)
# async def get_article(article_id: str) -> dict:
```

---

## 12. TEST PATTERNS

### Backend unit test:
```python
# backend/tests/unit/test_credibility.py
import pytest
from unittest.mock import AsyncMock, patch
from app.modules.ai.credibility import CredibilityEngine

@pytest.mark.asyncio
async def test_compute_credibility_high_quality_article():
    engine = CredibilityEngine()
    with patch.object(engine, 'compute_cross_verification', return_value=85.0):
        article = MockArticle(
            source_reputation=90,
            author="Jane Smith",
            url_count=5,
            published_at=datetime.now(timezone.utc),
            headline="RBI raises repo rate by 25 basis points",
            body_text="The Reserve Bank of India... [detailed text with citations]"
        )
        result = await engine.compute_composite_score(article)
        assert result.total >= 70, f"Expected high-quality article to score >= 70, got {result.total}"
        assert result.source_reputation > 0
        assert result.citation_presence > 0

@pytest.mark.asyncio
async def test_compute_credibility_clickbait_article():
    engine = CredibilityEngine()
    article = MockArticle(
        source_reputation=20,
        author=None,
        url_count=0,
        headline="YOU WON'T BELIEVE what happened next!!!",
        body_text="Short content with no citations."
    )
    result = await engine.compute_composite_score(article)
    assert result.total < 40, f"Expected clickbait to score < 40, got {result.total}"
```

### Frontend component test:
```typescript
// frontend/src/features/article/__tests__/ArticleCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import ArticleCard from '../ArticleCard'
import { mockArticle } from '@/test-utils/fixtures'

describe('ArticleCard', () => {
  it('renders article headline', () => {
    render(<ArticleCard article={mockArticle} />)
    expect(screen.getByRole('heading', { name: mockArticle.headline })).toBeInTheDocument()
  })

  it('shows credibility score badge', () => {
    render(<ArticleCard article={mockArticle} />)
    expect(screen.getByLabelText(/credibility score/i)).toBeInTheDocument()
  })

  it('calls onSummarize when summarize button clicked', async () => {
    const onSummarize = vi.fn()
    render(<ArticleCard article={mockArticle} onSummarize={onSummarize} />)
    fireEvent.click(screen.getByText('Summarize'))
    expect(onSummarize).toHaveBeenCalledWith(mockArticle.id)
  })

  it('is accessible — no ARIA violations', async () => {
    const { container } = render(<ArticleCard article={mockArticle} />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})
```

---

## 13. WHAT TO DO WHEN STUCK

```
Problem: "I don't know what the API response structure should be"
Solution: Check backend/app/modules/[module]/schemas.py — all schemas defined there.
          If not there yet: create the Pydantic schema first, then implement.

Problem: "I don't know where to put this new function"
Solution: Follow the layer rule:
          - Business logic → service.py
          - Database queries → repository.py
          - HTTP handling → router.py
          - AI calls → modules/ai/
          - Background jobs → workers/tasks.py

Problem: "The HuggingFace API is rate limited"
Solution: Check Redis cache first (hf_client.py does this automatically).
          Enable local sklearn fallback in hf_client.py.
          Never bypass the cache layer.

Problem: "Tests are failing after my changes"
Solution: Read the test failure message fully.
          Run: pytest tests/ -v --tb=short to see details.
          Fix the code, not the tests (unless the test itself is wrong).
          Never comment out failing tests.

Problem: "I'm not sure if this is the right approach"
Solution: Check MASTER_AI_BUILD_PROMPT.md for architecture decisions.
          Check APP_FLOW_COMPLETE.md for correct user flows.
          When in doubt: ask the user before implementing.
```

---

## 14. COMMIT MESSAGE FORMAT (Always Follow This)

```
Format: type(scope): description

Types:
  feat     - new feature
  fix      - bug fix
  test     - adding or fixing tests
  refactor - code change that doesn't add feature or fix bug
  perf     - performance improvement
  style    - formatting (no logic change)
  docs     - documentation only
  chore    - build/config changes

Examples:
  feat(auth): implement TOTP 2FA with pyotp
  feat(ai): add bias classification using cardiffnlp/roberta
  fix(feed): resolve infinite scroll duplication on fast scroll
  test(credibility): add edge cases for zero-URL articles
  perf(feed): add Redis cache for /api/v1/news/feed endpoint (60s TTL)
  feat(admin): add user suspend/unsuspend in admin panel

Rules:
  - Present tense ("add" not "added")
  - No period at end
  - Max 72 chars
  - Reference issue if applicable: feat(auth): add GitHub OAuth (#47)
```

---

## 15. SESSION START CHECKLIST

At the start of every new agent session, verify:

```bash
# 1. Infrastructure running
docker compose -f docker-compose.dev.yml ps
# All should show: running

# 2. Backend running
curl http://localhost:8000/health
# Expected: {"status":"ok",...}

# 3. No failing tests from previous session
cd backend && pytest tests/ -x -q
# Expected: all pass

# 4. No TypeScript errors
cd frontend && npx tsc --noEmit
# Expected: no output (no errors)

# 5. Git status clean
git status
# Expected: nothing to commit (or only your current work)

# 6. Check you're on the right branch
git branch
# Expected: feature/[whatever-you're-building]
```

---

## 16. QUICK REFERENCE — KEY ENDPOINTS

```
Auth:
  POST   /api/v1/auth/register
  POST   /api/v1/auth/login
  POST   /api/v1/auth/refresh
  POST   /api/v1/auth/logout
  GET    /api/v1/auth/verify-email?token=...
  POST   /api/v1/auth/forgot-password
  POST   /api/v1/auth/oauth/google
  POST   /api/v1/auth/oauth/github
  POST   /api/v1/auth/2fa/setup
  POST   /api/v1/auth/2fa/verify

News:
  GET    /api/v1/news/feed
  GET    /api/v1/news/trending/local
  GET    /api/v1/news/trending/global
  GET    /api/v1/news/article/{id}
  GET    /api/v1/news/article/{id}/related
  GET    /api/v1/search/global?q=

AI Features:
  POST   /api/v1/ai/summarize
  POST   /api/v1/ai/explain
  POST   /api/v1/ai/translate
  POST   /api/v1/ai/chat
  GET    /api/v1/ai/audio/{article_id}

User:
  GET    /api/v1/users/me
  PATCH  /api/v1/users/me
  GET    /api/v1/users/me/preferences
  PATCH  /api/v1/users/me/preferences
  POST   /api/v1/users/onboarding/complete

Workspace:
  GET    /api/v1/workspace/
  GET    /api/v1/notes/
  POST   /api/v1/notes/
  PATCH  /api/v1/notes/{id}
  GET    /api/v1/notes/{id}/versions

Markets:
  GET    /api/v1/markets/overview
  GET    /api/v1/markets/stock/{ticker}
  GET    /api/v1/markets/watchlist

Exam:
  GET    /api/v1/exam/upsc-articles
  GET    /api/v1/exam/daily-quiz
  POST   /api/v1/exam/quiz-attempt

Admin (devmontu.43@gmail.com ONLY):
  GET    /api/v1/admin/dashboard
  GET    /api/v1/admin/users
  PATCH  /api/v1/admin/users/{id}
  GET    /api/v1/admin/content/articles
  GET    /api/v1/admin/feature-flags
  PATCH  /api/v1/admin/feature-flags/{name}
  POST   /api/v1/admin/announcements
```

---

## 17. DO NOT — HARD BLOCKS FOR THE AGENT

```
DO NOT use any OpenAI, Anthropic, Gemini, or Cohere APIs.
  → Only HuggingFace open-source models.

DO NOT use localStorage or sessionStorage for sensitive data.
  → JWT in httpOnly cookies only. User prefs in Redux + API.

DO NOT use any CSS framework other than Tailwind CSS.
  → No Bootstrap, no Material UI, no Chakra UI.

DO NOT use class components in React.
  → Functional components with hooks only.

DO NOT use any as TypeScript escape.
  → Write the proper type. If you don't know it, ask.

DO NOT skip error handling.
  → Every async function needs try/catch. Every API call needs error state in UI.

DO NOT write migrations by hand.
  → Use: alembic revision --autogenerate -m "description"
  → Then review the generated file before applying.

DO NOT delete any test.
  → If a test is wrong, fix it. Never comment it out or delete it.

DO NOT change ports.
  → Backend: 8000. Frontend: 5173. PostgreSQL: 5432. Redis: 6379. ES: 9200.

DO NOT create a separate API for admin.
  → Admin is /api/v1/admin/* within the same FastAPI app. Protected by middleware.
```

---

*Agent Instructions — SHESH9094*
*Feed to agent at start of every session.*
*Version: 1.0 | April 25, 2026*
*These rules are final. Do not negotiate them.*
