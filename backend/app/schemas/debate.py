from pydantic import BaseModel
from typing import Optional, List

class DebateCreate(BaseModel):
    title: str
    description: Optional[str] = None

class DebateResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    creator_id: Optional[int] = None

    class Config:
        from_attributes = True

class ArgumentCreate(BaseModel):
    debate_id: int
    content: str
    stance: str  # 'pro' or 'con'

class ArgumentResponse(BaseModel):
    id: int
    debate_id: int
    content: str
    stance: str
    user_id: Optional[int] = None

    class Config:
        from_attributes = True

class DebateRequest(BaseModel):
    topic: str
    stance: str
