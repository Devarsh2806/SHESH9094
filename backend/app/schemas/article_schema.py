from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None

class Category(CategoryBase):
    model_config = ConfigDict(from_attributes=True)
    id: int

class SourceBase(BaseModel):
    name: str
    url: str

class Source(SourceBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    reputation_score: int

class ArticleBase(BaseModel):
    title: str
    source_url: str
    content_text: str
    published_at: Optional[datetime] = None

class ArticleCreate(ArticleBase):
    source_id: Optional[int] = None
    categories: List[str] = []

class Article(ArticleBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    source_id: Optional[int]
    ai_summary: Optional[str]
    bias_score: int
    credibility: int
    created_at: datetime
    source: Optional[Source]
    categories: List[Category]
