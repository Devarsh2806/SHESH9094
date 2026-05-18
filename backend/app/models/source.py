from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.core.database import Base

class Source(Base):
    __tablename__ = "sources"
    id = Column(Integer, primary_key=True)
    name = Column(String(200), unique=True, nullable=False)
    url = Column(String(500), nullable=False)
    reputation_score = Column(Integer, default=50)
    articles = relationship("Article", back_populates="source")
