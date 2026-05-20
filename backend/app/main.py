import asyncio
import json
import logging
import os
import time
from contextlib import asynccontextmanager
from collections import defaultdict
from fastapi import FastAPI, Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.types import ASGIApp
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

# ── CORE IMPORTS ──
from app.api import api_router
from app.core.config import settings
from app.core.database import engine, Base, verify_db_connection
from app.security.middleware import add_security_headers_middleware

# Load models so Base.metadata is fully populated before create_all
import app.models  # noqa: F401


# ── STRUCTURED JSON LOGGING ──
class _JsonFormatter(logging.Formatter):
    """Emit every log record as a single-line JSON object.
    Compatible with Render, Railway, Fly.io, and any log aggregator."""
    def format(self, record: logging.LogRecord) -> str:
        payload: dict = {
            "ts": self.formatTime(record, "%Y-%m-%dT%H:%M:%S"),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
        }
        if record.exc_info:
            payload["exc"] = self.formatException(record.exc_info)
        # Any extra keys passed via extra={} in logger calls
        for key, val in record.__dict__.items():
            if key not in logging.LogRecord.__dict__ and key not in payload:
                payload[key] = val
        return json.dumps(payload, default=str)


def _setup_logging() -> None:
    handler = logging.StreamHandler()
    handler.setFormatter(_JsonFormatter())
    root = logging.getLogger()
    root.handlers.clear()
    root.addHandler(handler)
    root.setLevel(logging.INFO)
    # Silence noisy third-party loggers
    for noisy in ("uvicorn.access", "sqlalchemy.engine", "httpx", "httpcore"):
        logging.getLogger(noisy).setLevel(logging.WARNING)


_setup_logging()
logger = logging.getLogger("shesh9094")


# ── LIFESPAN ──
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Graceful startup: DB failure → warn only, don't crash.
    RSS, market, AI endpoints remain operational without DB.
    DB-dependent endpoints (auth, articles) return 503 when DB is down.

    TIMEOUT: DB probe capped at 5 seconds. In test environments connecting
    to Supabase would block for 30s (pool_timeout). This prevents test hangs.
    """
    logger.info("startup", extra={"event": "startup", "service": "shesh9094"})
    db_ok = False

    # Skip DB probe in test environments to prevent hanging on offline Supabase
    _is_testing = os.environ.get("TESTING", "").lower() in ("1", "true", "yes")
    if _is_testing:
        logger.info("test_mode_skip_db_probe", extra={"event": "test_mode"})
        app.state.db_healthy = False
        yield
        return

    try:
        async def _startup_db():
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
            return await verify_db_connection()

        db_ok = await asyncio.wait_for(_startup_db(), timeout=float(os.environ.get("DB_STARTUP_TIMEOUT_SEC", "25")))
        if db_ok:
            logger.info("db_ready", extra={"event": "db_schema_synced", "target": "supabase"})
        else:
            logger.warning("⚠️  DB probe returned False — server starting in DEGRADED mode (RSS/AI endpoints still work)")
    except asyncio.TimeoutError:
        logger.warning(
            "⚠️  DB connection timed out (5s) — starting in DEGRADED mode. "
            "Auth and article DB endpoints will return 503. RSS/AI/Market endpoints are LIVE."
        )
    except Exception as exc:
        # Full traceback once at startup when DB_DIAG=1
        if os.environ.get("DB_DIAG", "").lower() in ("1", "true", "yes"):
            logger.exception(
                "DB startup failed — full traceback (DB_DIAG=1); starting DEGRADED"
            )
        else:
            logger.warning(
                "⚠️  DB connection failed: %s — starting in DEGRADED mode. "
                "Auth and article DB endpoints will return 503. RSS/AI/Market endpoints are LIVE.",
                exc,
            )
        # DO NOT raise — graceful degradation is better than full outage
    app.state.db_healthy = db_ok
    yield
    logger.info("shutdown", extra={"event": "shutdown"})

# ── RATE LIMITER — Custom in-memory, no external deps ────────────────────────
# Sliding window counter per IP per path prefix. Thread-safe for single process.
# MEMORY FIX: Stale entries purged every 10 minutes to prevent unbounded growth.
_rate_limit_store: dict = defaultdict(list)
_rate_limit_last_purge: float = time.time()
_RATE_LIMITS: dict[str, tuple[int, int]] = {
    "/auth/register": (5, 60),   # 5 requests per 60 seconds
    "/auth/login": (10, 60),     # 10 requests per 60 seconds
}
_PURGE_INTERVAL = 600  # Purge stale entries every 10 minutes


def _purge_stale_rate_limit_entries():
    """Remove IP entries that have had no requests in the last 10 minutes."""
    global _rate_limit_last_purge
    now = time.time()
    if now - _rate_limit_last_purge < _PURGE_INTERVAL:
        return
    _rate_limit_last_purge = now
    max_window = max(w for _, w in _RATE_LIMITS.values())
    stale_keys = [k for k, ts in _rate_limit_store.items()
                  if not ts or (now - max(ts)) > max_window * 2]
    for k in stale_keys:
        del _rate_limit_store[k]
    if stale_keys:
        logger.debug("rate_limit_purge", extra={"purged": len(stale_keys), "remaining": len(_rate_limit_store)})


def _check_rate_limit(ip: str, path: str) -> bool:
    """Returns True if request is allowed, False if rate limit exceeded."""
    # Skip rate limiting in test environments — TestClient uses a shared fake IP
    # ('testclient') so all test requests would share the same rate limit bucket.
    # The actual rate limit logic is unit-tested independently.
    if os.environ.get("TESTING", "").lower() in ("1", "true", "yes"):
        return True
    _purge_stale_rate_limit_entries()
    for prefix, (max_req, window) in _RATE_LIMITS.items():
        if path.endswith(prefix):
            key = f"{ip}:{prefix}"
            now = time.time()
            # Remove timestamps older than the window
            _rate_limit_store[key] = [t for t in _rate_limit_store[key] if now - t < window]
            if len(_rate_limit_store[key]) >= max_req:
                return False
            _rate_limit_store[key].append(now)
            return True
    return True  # No limit for this path

# ── APP ──
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
)


# ── CORS ─────────────────────────────────────────────────────────────────────
# Rules:
#   1. add_middleware(CORSMiddleware) MUST be the FIRST middleware call.
#   2. allow_origins=["*"] + allow_credentials=True is INVALID per the CORS
#      spec — browsers will block the response even if the server sends it.
#      Explicit origins must be used whenever credentials are involved.
#   3. _RequestTimingMiddleware is registered AFTER so CORS stays outermost.
#   4. Origins are loaded from settings.ALLOWED_ORIGINS (env-driven) so that
#      the production Vercel/Railway URLs are included automatically.
_CORS_ORIGINS: list[str] = [
    o.strip()
    for o in settings.ALLOWED_ORIGINS.split(",")
    if o.strip()
]
# Always include local dev origins as safety net
_LOCAL_DEV_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]
for _o in _LOCAL_DEV_ORIGINS:
    if _o not in _CORS_ORIGINS:
        _CORS_ORIGINS.append(_o)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)
logger.info("cors_configured", extra={"origins_count": len(_CORS_ORIGINS)})

# ── REQUEST TIMING + RATE LIMITING MIDDLEWARE ──
class _RequestTimingMiddleware(BaseHTTPMiddleware):
    """Log every request with method, path, status, duration. Enforces rate limits and adds security headers."""
    def __init__(self, app: ASGIApp) -> None:
        super().__init__(app)

    async def dispatch(self, request: Request, call_next):
        # ── Rate limit check (skip OPTIONS preflight) ──
        if request.method != "OPTIONS":
            client_ip = request.client.host if request.client else "unknown"
            if not _check_rate_limit(client_ip, request.url.path):
                return JSONResponse(
                    status_code=429,
                    content={
                        "success": False,
                        "error": "Too many requests. Please slow down and try again.",
                    },
                    headers={"Retry-After": "60"},
                )

        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start) * 1000, 1)

        # ── Security headers (applied to every response) ──
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

        # Skip health-check noise in logs
        if request.url.path not in ("/health", "/api/health"):
            logger.info(
                "request",
                extra={
                    "method": request.method,
                    "path": request.url.path,
                    "status": response.status_code,
                    "duration_ms": duration_ms,
                },
            )
        return response

app.add_middleware(_RequestTimingMiddleware)

# ── SECURITY HEADERS MIDDLEWARE (HSTS, CSP) ──
# Must be registered AFTER CORSMiddleware and _RequestTimingMiddleware.
# Adds Strict-Transport-Security and Content-Security-Policy to all responses.
add_security_headers_middleware(app)


# ── EXCEPTION HANDLERS ──
# Specific handlers — do NOT catch everything or you swallow 422 Pydantic errors.
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    detail = exc.detail if isinstance(exc.detail, (str, list, dict)) else str(exc.detail)
    return JSONResponse(status_code=exc.status_code, content={"error": detail})


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Pydantic v2 embeds the raw ValueError object in each error's `ctx["error"]` key.
    # json.dumps() cannot serialize ValueError objects — we must convert them to strings first.
    def _make_serializable(obj):
        if isinstance(obj, dict):
            return {k: _make_serializable(v) for k, v in obj.items()}
        if isinstance(obj, (list, tuple)):
            return [_make_serializable(i) for i in obj]
        if isinstance(obj, (str, int, float, bool)) or obj is None:
            return obj
        return str(obj)  # catches ValueError, Exception, and any other non-serializable type

    safe_errors = _make_serializable(exc.errors())
    return JSONResponse(
        status_code=422,
        content={"error": "Validation failed", "detail": safe_errors},
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Production-safe global catch-all.
    Internal error details are NEVER sent to the client.
    Full traceback is written to structured logs only.
    """
    import traceback
    import os
    traceback.print_exc()
    logger.exception("unhandled_server_error", extra={
        "path": request.url.path,
        "method": request.method,
        "error_type": type(exc).__name__,
        # Do NOT log full message — may contain PII or DB credentials
    })
    # Only expose detail in explicit DEBUG mode
    debug_mode = os.getenv("DEBUG", "false").lower() == "true"
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "An internal server error occurred. Please try again later.",
            **({"debug_detail": str(exc)} if debug_mode else {}),
        }
    )


# ── ROUTES ──
app.include_router(api_router, prefix=settings.API_V1_STR)

# Dedicated health endpoint on the API router prefix so it is NEVER shadowed
# by the static SPA mount. Accessible at /api/health.
@app.get("/api/health", tags=["System"])
async def api_health(request: Request):
    """
    Live SELECT 1 on each request (non-test) so status matches the database right now
    and the app recovers if Postgres comes up after startup. Refreshes app.state.db_healthy.

    Under TESTING=1, uses lifespan state only so pytest never opens a real TCP socket.
    """
    _is_testing = os.environ.get("TESTING", "").lower() in ("1", "true", "yes")
    if _is_testing:
        db_healthy = getattr(request.app.state, "db_healthy", False)
    else:
        db_healthy = await verify_db_connection()
        request.app.state.db_healthy = db_healthy
    status_code = 200 if db_healthy else 503
    from fastapi.responses import JSONResponse
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "healthy" if db_healthy else "degraded",
            "db": db_healthy,
            "version": settings.VERSION,
        },
    )


# ── STATIC FILES ──
BASE_DIR = os.path.dirname(__file__)
STATIC_DIR = os.path.join(BASE_DIR, "static")

if os.path.exists(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


# ── HEALTH (must be declared BEFORE the catch-all SPA route) ──
@app.get("/health", tags=["System"])
async def health():
    return {"status": "ok", "version": settings.VERSION}


# ── ROOT ──
@app.get("/")
async def root():
    index = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index):
        return FileResponse(index)
    return {"status": "running", "version": settings.VERSION}


# ── SPA CATCH-ALL (must be LAST so it does not shadow other routes) ──
# CRITICAL: /api/* paths must NEVER fall through to the SPA — return JSON 404.
@app.get("/{path:path}")
async def spa(path: str):
    # Block any /api/* paths from serving HTML — guarantees JSON error contract
    if path.startswith("api/") or path == "api":
        return JSONResponse(status_code=404, content={"error": "API endpoint not found", "path": f"/{path}"})
    index = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index):
        return FileResponse(index)
    return JSONResponse(status_code=404, content={"error": "not found"})


# ── LOCAL RUN ──
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)