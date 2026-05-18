from pydantic import BaseModel
from typing import Optional, Dict

class CredibilityReport(BaseModel):
    article_id: int
    score: int
    fact_check_confidence: float
    bias_index: float
    analysis_breakdown: Dict[str, str]

class SourceTransparency(BaseModel):
    source_name: str
    reputation_score: int
    domain_authority: Optional[int]
    ownership_info: Optional[str]
