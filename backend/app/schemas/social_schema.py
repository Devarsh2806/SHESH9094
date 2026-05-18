from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class StudyGroupBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_private: bool = False

class StudyGroup(StudyGroupBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime
    member_count: int = 0

class ForumThreadBase(BaseModel):
    title: str
    content: str
    group_id: Optional[int] = None

class ForumThread(ForumThreadBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    created_at: datetime

class CommentBase(BaseModel):
    content: str
    thread_id: int

class Comment(CommentBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    created_at: datetime

class NewsCommentCreate(BaseModel):
    article_id: int
    content: str
