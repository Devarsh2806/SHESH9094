from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import time

# A highly resilient edge rate limiter proxy for academic demonstration
# In an enterprise production edge, this state links to an asynchronous Redis cluster
RATE_LIMIT_DURATION = 60 # Check window in seconds
RATE_LIMIT_REQUESTS = 150 # Max hits allowed
client_tracker = {}

def add_security_headers_middleware(app: FastAPI):
    """
    Middleware that permanently intercepts every single incoming and outgoing HTTP byte.
    Enforces Rate Limiting and strict enterprise browser security parameters.
    """
    @app.middleware("http")
    async def security_pipeline(request: Request, call_next):
        # 1. Anti-DDOS IP Rate Limiting Detection
        client_ip = request.client.host if request.client else "127.0.0.1"
        current_time = time.time()
        
        if client_ip not in client_tracker:
            client_tracker[client_ip] = []
            
        # Clean old request markers from memory
        client_tracker[client_ip] = [t for t in client_tracker[client_ip] if current_time - t < RATE_LIMIT_DURATION]
        
        if len(client_tracker[client_ip]) > RATE_LIMIT_REQUESTS:
            return JSONResponse(status_code=429, content={"detail": "Strict Rate Limit Exceeded. Volumetric Block Active."})
            
        client_tracker[client_ip].append(current_time)

        # 2. Yield to Framework
        response = await call_next(request)

        # 3. Inject Advanced Enterprise Security Headers before replying to client
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY" # Blocks malicious Clickjacking wrappers
        response.headers["X-XSS-Protection"] = "1; mode=block" # Stops cross-site scripting reflections
        response.headers["Content-Security-Policy"] = "default-src 'self' http://localhost:8000; script-src 'self' 'unsafe-inline'; connect-src 'self' ws://localhost:8000 http://localhost:8000;"
        
        return response
