
import asyncio
import logging
import sys
import os

# Ensure the app context is available
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.services.news.aggregator import news_aggregator
from app.core.database import async_session_maker

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("SHESH9094_SYNC")

async def sync():
    """
    Sovereign Sync: Triggers the full intelligence ingestion cycle.
    """
    logger.info("Initializing Intelligence Node Synchronization...")
    async with async_session_maker() as db:
        await news_aggregator.pulse_check(db)
    logger.info("Synchronization Protocol Complete.")

if __name__ == "__main__":
    asyncio.run(sync())
