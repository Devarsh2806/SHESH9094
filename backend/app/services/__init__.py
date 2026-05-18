# SHESH9094 DIAMOND SERVICES REGISTRY
# Sovereign Intelligence Infrastructure 3.0

from .websocket_manager import manager as socket_manager
from .payment_service import billing_service
from .ai_service import generate_unified_news_intelligence
from .scraper_service import trigger_background_scraping
from .syllabus_service import map_article_to_upsc_gs
from .flashcard_engine import generate_article_flashcards

# Infrastructure initialized as static nodes for global matrix access
__all__ = [
    "socket_manager",
    "billing_service",
    "generate_unified_news_intelligence",
    "trigger_background_scraping",
    "map_article_to_upsc_gs",
    "generate_article_flashcards"
]
