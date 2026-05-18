from sqlalchemy import Column, Integer, String, ForeignKey, Text, Table, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

article_categories = Table(
    "article_categories", Base.metadata,
    Column("article_id", Integer, ForeignKey("articles.id")),
    Column("category_id", Integer, ForeignKey("categories.id"))
)

class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("sources.id"), nullable=True)
    source_url = Column(String(500), unique=True, nullable=False)
    title = Column(String(500), nullable=False)
    content_text = Column(Text, nullable=False)
    ai_summary = Column(Text, nullable=True) 
    summary_school = Column(Text, nullable=True) 
    summary_expert = Column(Text, nullable=True) 
    bias_score = Column(Integer, default=0) 
    credibility = Column(Integer, default=0)
    published_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    source = relationship("Source", back_populates="articles")
    categories = relationship("Category", secondary=article_categories, back_populates="articles_in_category")
    bookmarks = relationship("Bookmark", back_populates="article")
    flashcards = relationship("Flashcard", back_populates="article")

# Note: Search indices are often added via migrations or raw SQL for ts_vector
# For the Diamond Intelligence platform, we use a hybrid title/content weight logic in the router.

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(500))
    articles_in_category = relationship("Article", secondary=article_categories, back_populates="categories")
    interested_users = relationship("User", secondary="user_interests", back_populates="interests")
