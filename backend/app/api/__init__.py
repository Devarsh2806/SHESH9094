from fastapi import APIRouter
from .auth import routes as auth_routes, onboarding as onboarding_routes
from .news import routes as news_routes
from .workspace import bookmarks, flashcards, notes
from .exam import upsc
from .social import routes as social_routes, groups as group_routes
from .ai import assistant, summarize, translate, bias, ocr as ai_ocr, flashcard as ai_flashcard
from . import ai_advanced
from .analytics import routes as analytics_routes
from .teacher import classroom, hub as teacher_hub
from .media import router as media_router
from .knowledge import router as knowledge_router
from . import counselor, discovery, payments, user_mgmt, market, library, sports as sports_routes
from .admin import routes as admin_routes
from . import sockets as sockets_routes

api_router = APIRouter()

api_router.include_router(auth_routes.router)
api_router.include_router(onboarding_routes.router)
api_router.include_router(news_routes.router)
api_router.include_router(bookmarks.router)
api_router.include_router(flashcards.router)
api_router.include_router(notes.router)
api_router.include_router(upsc.router)
api_router.include_router(social_routes.router)
api_router.include_router(group_routes.router)
api_router.include_router(assistant.router)
api_router.include_router(summarize.router)
api_router.include_router(translate.router)
api_router.include_router(bias.router)
api_router.include_router(analytics_routes.router)
api_router.include_router(classroom.router)
api_router.include_router(teacher_hub.router)
api_router.include_router(media_router)
api_router.include_router(knowledge_router)
api_router.include_router(ai_ocr.router)
api_router.include_router(ai_flashcard.router)
api_router.include_router(counselor.router)
api_router.include_router(discovery.router)
api_router.include_router(ai_advanced.router)
api_router.include_router(payments.router)
api_router.include_router(user_mgmt.router)
api_router.include_router(market.router)
api_router.include_router(library.router)
api_router.include_router(sports_routes.router)
api_router.include_router(admin_routes.router)
api_router.include_router(sockets_routes.broadcast_router)
api_router.include_router(sockets_routes.chat_router)
