from sqlalchemy import Column, Integer, String, ForeignKey, Float, JSON, DateTime
from sqlalchemy.sql import func
from app.core.database import Base

class CredibilityScore(Base):
    __tablename__ = "credibility_scores"
    id = Column(Integer, primary_key=True)
    article_id = Column(Integer, ForeignKey("articles.id"))
    total_score = Column(Integer, default=50) # 0-100
    fact_check_confidence = Column(Float, default=0.0)
    bias_index = Column(Float, default=0.0) # -1.0 to 1.0 (Left to Right)
    metrics_json = Column(JSON) # Detailed breakdown of scoring
    last_updated = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

class SourceReputation(Base):
    __tablename__ = "source_reputations"
    id = Column(Integer, primary_key=True)
    source_id = Column(Integer, ForeignKey("sources.id"))
    domain_authority = Column(Integer, default=50)
    historical_accuracy = Column(Float, default=0.5)
    ownership_transparency = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
