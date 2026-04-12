from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import our modular routers and security configurations
from api import auth, news, ai_advanced, workspaces, sockets, counselor
from security.middleware import add_security_headers_middleware

app = FastAPI(
    title="SHESH9094 AI News Platform",
    description="Backend API powered by 100% Free/Unlimited tier services",
    version="1.0.0"
)

# CORS configuration for Frontend (React localhost override)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In a live production Edge container, clamp this to your deployment URIs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Apply rigid enterprise security protocols
add_security_headers_middleware(app)

# Map all micro-service routers onto the Core App Node
app.include_router(auth.router)
app.include_router(news.router)
app.include_router(ai_advanced.router)
app.include_router(workspaces.router)
app.include_router(sockets.router)
app.include_router(counselor.router)

@app.get("/")
async def root():
    return {
        "status": "online",
        "message": "SHESH9094 System is operational and tracking incoming nodes."
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
