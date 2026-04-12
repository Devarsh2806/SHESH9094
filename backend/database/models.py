from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Table
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base

# Association table for Group members
group_members = Table(
    "group_members",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("group_id", Integer, ForeignKey("study_groups.id"))
)

# Association table for Article Categories
article_categories = Table(
    "article_categories",
    Base.metadata,
    Column("article_id", Integer, ForeignKey("articles.id")),
    Column("category_id", Integer, ForeignKey("categories.id"))
)

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100))
    is_active = Column(Boolean, default=True)
    is_premium = Column(Boolean, default=False)
    current_streak = Column(Integer, default=0) # Gamification core
    highest_streak = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    bookmarks = relationship("Bookmark", back_populates="user")
    flashcards = relationship("Flashcard", back_populates="user")
    comments = relationship("Comment", back_populates="user")
    activity_logs = relationship("ActivityLog", back_populates="user")
    groups = relationship("StudyGroup", secondary=group_members, back_populates="members")

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255))
    
    articles = relationship("Article", secondary=article_categories, back_populates="categories")

class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True, index=True)
    source_url = Column(String(500), unique=True, nullable=False)
    title = Column(String(500), nullable=False)
    content_text = Column(Text, nullable=False)
    ai_summary = Column(Text, nullable=True) 
    bias_score = Column(Integer, default=0) 
    published_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    bookmarks = relationship("Bookmark", back_populates="article")
    flashcards = relationship("Flashcard", back_populates="article")
    comments = relationship("Comment", back_populates="article")
    categories = relationship("Category", secondary=article_categories, back_populates="articles")

class Comment(Base):
    """Social Debate Feature on News Articles"""
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"))
    content = Column(Text, nullable=False)
    upvotes = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="comments")
    article = relationship("Article", back_populates="comments")

class StudyGroup(Base):
    """Collaborative Study Groups/Virtual Classrooms"""
    __tablename__ = "study_groups"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    members = relationship("User", secondary=group_members, back_populates="groups")

class ActivityLog(Base):
    """Analytics and Streak tracking"""
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action_type = Column(String(50), nullable=False) # e.g., 'READ_ARTICLE', 'ANSWER_FLASHCARD'
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="activity_logs")

class Bookmark(Base):
    __tablename__ = "bookmarks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"))
    user = relationship("User", back_populates="bookmarks")
    article = relationship("Article", back_populates="bookmarks")

class Flashcard(Base):
    __tablename__ = "flashcards"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    next_review_at = Column(DateTime(timezone=True), server_default=func.now())
    user = relationship("User", back_populates="flashcards")
    article = relationship("Article", back_populates="flashcards")
