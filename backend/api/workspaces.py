from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from pydantic import BaseModel
from database.database import get_db
from database.models import User, Flashcard, Article
from auth.deps import get_current_user
from services.flashcard_engine import generate_article_flashcards

router = APIRouter(prefix="/api/workspace", tags=["UPSC Workspaces"])

class FlashcardGenRequest(BaseModel):
    article_id: int

@router.post("/generate-flashcards")
async def create_interactive_flashcards(request: FlashcardGenRequest, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Automatically rips a complex article and actively binds new Q/A flashcards to the user's workspace."""
    art_result = await db.execute(select(Article).where(Article.id == request.article_id))
    article = art_result.scalars().first()
    
    if not article:
        raise HTTPException(status_code=404, detail="Article Reference Lost")
        
    # Trigger Dynamic LLM Generation
    cards = await generate_article_flashcards(article.content_text)
    
    saved_cards = []
    for c in cards:
        new_card = Flashcard(
            user_id=current_user.id,
            article_id=article.id,
            question=c["question"],
            answer=c["answer"]
        )
        db.add(new_card)
        saved_cards.append(new_card)
        
    await db.commit()
    return {"message": f"Successfully bound {len(saved_cards)} new educational Flashcards to your UPSC Workspace!"}

@router.get("/my-flashcards")
async def get_my_flashcards(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Yields all user flashcards for spatial/spaced repetition UI."""
    result = await db.execute(select(Flashcard).where(Flashcard.user_id == current_user.id))
    return result.scalars().all()
