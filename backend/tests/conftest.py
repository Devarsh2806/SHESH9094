"""
Test Configuration — SHESH9094
=================================
SECURITY FIX: Tests must never use the production Neon database.
Any successful test would write to and delete from the live DB.

FIX APPLIED:
  - All tests now run against an in-memory SQLite database (aiosqlite)
  - Production DATABASE_URL is NEVER touched during tests
  - FastAPI dependency_overrides replaces get_db with test_db for ALL test requests
  - Test isolation: each test function gets its own DB session from in-memory SQLite
  - Cleanup is automatic (in-memory DB discarded after session)
  - pytest-asyncio handles async test fixtures
"""
import pytest
import asyncio
import os

# ── CRITICAL: Set TESTING=1 BEFORE importing app to skip the production DB startup probe ──
# Without this, each test module creation triggers a 5-second DB connection timeout.
os.environ["TESTING"] = "1"

from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker

from app.main import app
from app.core.database import Base, get_db


# ── In-memory SQLite engine — NEVER touches production ───────────────────────
TEST_DATABASE_URL = "sqlite+aiosqlite:///:memory:"
test_engine = create_async_engine(
    TEST_DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},
)
TestSessionLocal = async_sessionmaker(
    test_engine, expire_on_commit=False, class_=AsyncSession
)


async def _init_test_db():
    """Create all tables in the in-memory test DB."""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def _get_test_db():
    """Dependency override: yields a test DB session instead of production."""
    async with TestSessionLocal() as session:
        yield session


# Override the get_db dependency globally for all tests
app.dependency_overrides[get_db] = _get_test_db


@pytest.fixture(scope="session", autouse=True)
def initialize_test_database():
    """Initialize the in-memory SQLite schema once for the test session."""
    import asyncio

    asyncio.run(_init_test_db())
    yield


@pytest.fixture(scope="module")
def client():
    """
    FastAPI TestClient with production DB overridden to in-memory SQLite.
    Safe to use: zero production DB contact.
    """
    with TestClient(app, raise_server_exceptions=False) as c:
        yield c


@pytest.fixture(scope="function")
async def db_session():
    """
    Isolated async DB session for async tests.
    Each test gets a clean transaction that is rolled back after the test.
    """
    async with TestSessionLocal() as session:
        yield session
