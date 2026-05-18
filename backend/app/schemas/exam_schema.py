from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class SyllabusTarget(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    exam_name: str
    year: int
    subject: str

class PracticeQuestion(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    question_text: str
    options: List[str]
    correct_option: int
    explanation: Optional[str]

class MockTestBase(BaseModel):
    title: str
    exam_type: str
    duration_minutes: int

class MockTest(MockTestBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
