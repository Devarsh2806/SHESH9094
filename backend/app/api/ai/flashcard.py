import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.api.ai.rate_limit import ai_rate_limit
from app.models.user import User
from app.models.article import Article
from app.models.workspace import Flashcard
from app.schemas.ai_schema import FlashcardGenRequest
from app.services.ai_service import client as ai_client
import json

logger = logging.getLogger("shesh9094.ai.flashcard")
router = APIRouter(prefix="/ai/flashcard", tags=["Advanced AI"])

@router.post("/generate", dependencies=[Depends(ai_rate_limit("flashcard"))])
async def generate_article_flashcards(request: FlashcardGenRequest, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """AI Education Engine: Rips intelligence from an article into flashcard nodes."""
    result = await db.execute(select(Article).where(Article.id == request.article_id))
    article = result.scalars().first()
    
    if not article:
        raise HTTPException(status_code=404, detail="Article archive not found.")
        
    # ── Prompt Injection Defense: sanitize DB content before inserting into prompt ──
    # 1. Strip control characters that could break JSON parsing or manipulate AI behavior
    # 2. Hard-cap at 3000 chars — sufficient context, prevents token flooding
    _CONTROL_CHARS = "".join(chr(i) for i in range(32) if chr(i) not in "\n\r\t")
    raw_content = article.content_text or article.summary or ""
    safe_content = raw_content.translate(str.maketrans("", "", _CONTROL_CHARS))[:3000]
    safe_title = (article.title or "")[:200].translate(str.maketrans("", "", _CONTROL_CHARS))

    prompt = f"""Generate {request.count} high-depth MCQ/Q&A flashcards for a UPSC aspirant based on the article below.
Return a JSON object with a "flashcards" key containing a list. Each item must have:
- question: The query string
- answer: The solution string

===ARTICLE START===
Title: {safe_title}
Content: {safe_content}
===ARTICLE END===

Return ONLY valid JSON. Do not include any text outside the JSON structure.
"""
    
    try:
        completion = await ai_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            response_format={"type": "json_object"}
        )
        cards_data = json.loads(completion.choices[0].message.content).get("flashcards", [])
        
        created_cards = []
        for c in cards_data:
            new_card = Flashcard(
                user_id=current_user.id,
                article_id=article.id,
                question=c["question"],
                answer=c["answer"]
            )
            db.add(new_card)
            created_cards.append(new_card)
            
        await db.commit()
        return {"status": "success", "count": len(created_cards)}
    except Exception as exc:
        await db.rollback()
        logger.error("flashcard_ai_failure", extra={"event": "ai_fail", "error_type": type(exc).__name__})
        raise HTTPException(status_code=500, detail="AI flashcard generation failed. Please try again.")
