from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional

class AISummaryRequest(BaseModel):
    article_id: int
    detail_level: str = "balanced" # high, balanced, low

class AISummaryResponse(BaseModel):
    model_config = ConfigDict(extra="allow")
    ai_summary: Optional[str] = None
    summary_school: Optional[str] = None
    summary_expert: Optional[str] = None
    summary_bullet: Optional[List[str]] = None
    sentiment: str = "Neutral"

class AITranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000, description="Text to translate (max 5000 chars)")
    target_language: str = Field(..., min_length=2, max_length=50)

class AITranslateResponse(BaseModel):
    translated_text: str
    detected_language: Optional[str]

class FlashcardGenRequest(BaseModel):
    article_id: int
    count: int = Field(default=5, ge=1, le=20, description="Number of flashcards (1-20)")

class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="Message to AI assistant (max 2000 chars)")
    context_article_id: Optional[int] = None

class AIChatResponse(BaseModel):
    reply: str
    sources: List[str] = []
