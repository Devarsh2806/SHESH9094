from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Table
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

# Association Tables
user_interests = Table(
    "user_interests", Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("category_id", Integer, ForeignKey("categories.id"))
)

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100))
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    is_super_admin = Column(Boolean, default=False)  # Permanent — only set for SUPER_ADMIN_EMAIL
    is_premium = Column(Boolean, default=False)
    role_clearance = Column(String(50), default='INITIALIZING_NODE') 
    country_code = Column(String(10), default='IN') 
    state_focus = Column(String(50), nullable=True) 
    preferred_language = Column(String(50), default='English')
    current_streak = Column(Integer, default=0) 
    highest_streak = Column(Integer, default=0)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    
    settings = relationship("UserSettings", back_populates="user", uselist=False)
    profile = relationship("UserProfile", back_populates="user", uselist=False)
    interests = relationship("Category", secondary=user_interests, back_populates="interested_users")
    bookmarks = relationship("Bookmark", back_populates="user")
    flashcards = relationship("Flashcard", back_populates="user")
    activity_logs = relationship("ActivityLog", back_populates="user")

class UserSettings(Base):
    __tablename__ = "user_settings"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    theme_preset = Column(String(50), default='diamond')
    focus_mode = Column(Boolean, default=False)
    ai_summary_level = Column(String(20), default='adaptive')
    user = relationship("User", back_populates="settings")

class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    # Production Calibration Nodes
    selected_goal = Column(String(200), nullable=True)
    interest_map = Column(Text, nullable=True) # JSON stored as Text for compatibility
    language_matrix = Column(Text, nullable=True) # JSON stored as Text
    exam_focus = Column(String(100), nullable=True)
    state_focus = Column(String(100), nullable=True)
    
    user = relationship("User", back_populates="profile")

class ActivityLog(Base):
    __tablename__ = "activity_logs"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action_type = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="activity_logs")
