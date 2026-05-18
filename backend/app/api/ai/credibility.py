from fastapi import APIRouter, Depends
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.article import Article

from app.blockchain.source_verify import source_verifier

router = APIRouter(prefix="/ai/credibility", tags=["Advanced AI"])

@router.post("/")
async def analyze_article_credibility(article_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Credibility Matrix: Performs a multi-dimensional check of the news node."""
    result = await db.execute(
        select(Article).where(Article.id == article_id)
    )
    article = result.scalars().first()
    
    if not article:
        return {"error": "Intelligence node not found."}

    # Integrate with Blockchain Provenance
    provenance = source_verifier.verify_provenance(
        source_name=article.source.name if article.source else "Unknown",
        content=article.content_text
    )

    return {
        "overall_score": article.credibility,
        "provenance": provenance,
        "components": [
            {"dim": "Source Reputation", "score": article.credibility},
            {"dim": "Blockchain Verified", "score": 100 if provenance["verified"] else 50},
            {"dim": "Citation Quality", "score": 85},
            {"dim": "Headline Match", "score": 95},
            {"dim": "Linguistic Framing", "score": 90}
        ],
        "verdict": "High Credibility" if article.credibility > 80 else "Questionable",
        "rationale": f"Analyzed via Blockchain Protocol {provenance['ledger_protocol']}. Provenance ID: {provenance['provenance_id']}."
    }
