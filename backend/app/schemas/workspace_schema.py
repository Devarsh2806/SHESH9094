from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class BookmarkCreate(BaseModel):
    article_id: int
    collection_id: Optional[int] = None

class Bookmark(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    article_id: int
    user_id: int
    collection_id: Optional[int]

class FlashcardBase(BaseModel):
    question: str
    answer: str
    article_id: Optional[int] = None

class FlashcardCreate(FlashcardBase):
    pass

class Flashcard(FlashcardBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    repetition: int
    easiness_factor: float
    interval: int
    next_review_at: datetime

class UserNoteBase(BaseModel):
    title: Optional[str] = None
    content: str
    article_id: Optional[int] = None

class UserNoteCreate(UserNoteBase):
    pass

class UserNote(UserNoteBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    last_edited_at: Optional[datetime]

class UserNoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
