from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class WorkspaceCollection(Base):
    __tablename__ = "workspace_collections"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String(200), nullable=False)
    color = Column(String(20), default="#3b82f6")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    bookmarks = relationship("Bookmark", back_populates="collection")

class Bookmark(Base):
    __tablename__ = "bookmarks"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"))
    collection_id = Column(Integer, ForeignKey("workspace_collections.id"), nullable=True)
    
    user = relationship("User", back_populates="bookmarks")
    article = relationship("Article", back_populates="bookmarks")
    collection = relationship("WorkspaceCollection", back_populates="bookmarks")

class Flashcard(Base):
    """Diamond Educational Node: SM-2 Spaced Repetition engine."""
    __tablename__ = "flashcards"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    
    # SM-2 Logic Fields
    repetition = Column(Integer, default=0)
    easiness_factor = Column(Float, default=2.5)
    interval = Column(Integer, default=0)
    next_review_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="flashcards")
    article = relationship("Article", back_populates="flashcards")

class UserNote(Base):
    __tablename__ = "user_notes"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=True)
    title = Column(String(200))
    content = Column(Text)
    last_edited_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
