from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import time
import logging

logger = logging.getLogger("SHESH9094_SENTINEL")

RATE_LIMIT_DURATION = 60
RATE_LIMIT_REQUESTS = 150
_MAX_TRACKER_SIZE = 10_000  # Prevent unbounded memory growth
client_tracker: dict = {}

def add_security_headers_middleware(app: FastAPI):
    """
    Security Middleware: Adds HSTS, CSP, and security headers to all responses.
    Registered AFTER CORSMiddleware so security headers apply to all responses
    including CORS preflight responses.
    
    Memory safety: client_tracker is capped at _MAX_TRACKER_SIZE entries.
    """
    @app.middleware("http")
    async def security_pipeline(request: Request, call_next):
        client_ip = request.client.host if request.client else "127.0.0.1"
        current_time = time.time()

        # 1. IP Rate Limiting with memory cap
        if client_ip not in client_tracker:
            # Evict oldest entry if tracker is full
            if len(client_tracker) >= _MAX_TRACKER_SIZE:
                oldest = next(iter(client_tracker))
                del client_tracker[oldest]
            client_tracker[client_ip] = []
        client_tracker[client_ip] = [
            t for t in client_tracker[client_ip] if current_time - t < RATE_LIMIT_DURATION
        ]

        if len(client_tracker[client_ip]) > RATE_LIMIT_REQUESTS:
            logger.warning(f"SENTINEL BLOCK: Rate limit for {client_ip}")
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Intelligence node throttled."},
            )
        client_tracker[client_ip].append(current_time)

        # 2. SQL Injection / Path Traversal Interceptor (query params only)
        forbidden = ["SELECT ", "UNION ", "INSERT ", "DELETE ", "DROP ", "/ETC/PASSWD", "../"]
        query_params = str(request.query_params).upper()
        if any(f in query_params for f in forbidden):
            logger.warning(f"SENTINEL ALERT: Malicious pattern from {client_ip}")
            return JSONResponse(status_code=403, content={"detail": "Forbidden pattern detected."})

        response = await call_next(request)

        # 3. Enterprise Security Headers
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"  # Hardened from SAMEORIGIN — no embedded frames
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

        # Content Security Policy — unsafe-eval removed (React production builds don't need it)
        csp = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' data: https://fonts.gstatic.com; "
            "img-src * data: blob:; "
            "media-src * data: blob:; "
            "connect-src * ws: wss:;"
        )
        response.headers["Content-Security-Policy"] = csp

        return response

