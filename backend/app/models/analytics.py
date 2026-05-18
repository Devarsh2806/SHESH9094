from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class ReadingEvent(Base):
    __tablename__ = "reading_events"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"))
    category = Column(String(100), nullable=True) # Denormalized for speed
    duration_seconds = Column(Integer, default=0)
    scroll_depth = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    article = relationship("Article")

class SessionLog(Base):
    __tablename__ = "session_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    login_at = Column(DateTime(timezone=True), server_default=func.now())
    logout_at = Column(DateTime(timezone=True), nullable=True)
    device_info = Column(String(200))

class FeatureUsage(Base):
    __tablename__ = "feature_usage"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    feature_name = Column(String(100)) # e.g., 'ai_summary', 'flashcard_gen'
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
