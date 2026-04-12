import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

# We default to an async sqlite file so you can develop locally instantly without WiFi
# When you plugin your free Neon Tech Postgres URL in .env, it takes over.
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "sqlite+aiosqlite:///./shesh9094_dev.db" # Fallback local database
)

# create_async_engine allows non-blocking database queries, massive for 100M+ scale.
engine = create_async_engine(DATABASE_URL, echo=False)

async_session_maker = async_sessionmaker(
    engine, expire_on_commit=False, class_=AsyncSession
)

Base = declarative_base()

# FastAPI Dependency
async def get_db():
    """Yields a database session to be used in FastAPI endpoints."""
    async with async_session_maker() as session:
        yield session
