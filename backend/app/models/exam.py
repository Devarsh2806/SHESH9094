from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class SyllabusTarget(Base):
    __tablename__ = "syllabus_targets"
    id = Column(Integer, primary_key=True)
    exam_name = Column(String(100), default='UPSC CSE')
    paper_code = Column(String(50))
    topic_header = Column(String(200))
    description = Column(Text)
    
    questions = relationship("PracticeQuestion", back_populates="syllabus")

class PracticeQuestion(Base):
    __tablename__ = "practice_questions"
    id = Column(Integer, primary_key=True)
    syllabus_id = Column(Integer, ForeignKey("syllabus_targets.id"))
    question_text = Column(Text, nullable=False)
    option_a = Column(String(500))
    option_b = Column(String(500))
    option_c = Column(String(500))
    option_d = Column(String(500))
    correct_option = Column(String(1))
    explanation = Column(Text)
    
    syllabus = relationship("SyllabusTarget", back_populates="questions")

class UserQuestionResult(Base):
    __tablename__ = "user_question_results"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    question_id = Column(Integer, ForeignKey("practice_questions.id"))
    is_correct = Column(Boolean)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class MockTest(Base):
    __tablename__ = "mock_tests"
    id = Column(Integer, primary_key=True)
    title = Column(String(200))
    subject = Column(String(100))
    
    attempts = relationship("UserMockAttempt", back_populates="test")

class UserMockAttempt(Base):
    __tablename__ = "user_mock_attempts"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    test_id = Column(Integer, ForeignKey("mock_tests.id"))
    score = Column(Float)
    completed_at = Column(DateTime(timezone=True), server_default=func.now())
    
    test = relationship("MockTest", back_populates="attempts")
