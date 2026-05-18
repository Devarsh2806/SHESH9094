from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Table
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

# Association
group_members = Table(
    "group_members", Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id")),
    Column("group_id", Integer, ForeignKey("study_groups.id"))
)

class StudyGroup(Base):
    __tablename__ = "study_groups"
    id = Column(Integer, primary_key=True)
    name = Column(String(200), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    members = relationship("User", secondary=group_members)
    threads = relationship("SocialThread", back_populates="group")

class SocialThread(Base):
    __tablename__ = "social_threads"
    id = Column(Integer, primary_key=True)
    group_id = Column(Integer, ForeignKey("study_groups.id"), nullable=True)
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=True)
    title = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    group = relationship("StudyGroup", back_populates="threads")
    comments = relationship("Comment", back_populates="thread")

class Comment(Base):
    __tablename__ = "comments"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    article_id = Column(Integer, ForeignKey("articles.id"), nullable=True)
    thread_id = Column(Integer, ForeignKey("social_threads.id"), nullable=True)
    content = Column(Text, nullable=False)
    upvotes = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User")
    article = relationship("Article")
    thread = relationship("SocialThread", back_populates="comments")
