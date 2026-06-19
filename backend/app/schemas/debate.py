from pydantic import BaseModel, ConfigDict
from typing import Optional, List

class DebateCreate(BaseModel):
    title: str
    description: Optional[str] = None

class DebateResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    creator_id: Optional[int] = None

    model_config = ConfigDict(from_attributes=True)

class ArgumentCreate(BaseModel):
    debate_id: int
    content: str
    stance: str  # 'pro' or 'con'
    username: Optional[str] = None
    is_anonymous: Optional[bool] = False
    parent_id: Optional[int] = None
    steelman_summary: Optional[str] = None

class ArgumentResponse(BaseModel):
    id: int
    debate_id: int
    content: str
    stance: str
    user_id: Optional[int] = None
    username: Optional[str] = None
    is_flagged: bool = False
    flag_reason: Optional[str] = None
    is_fact_checked: bool = False
    fact_check_status: Optional[str] = None
    fact_check_details: Optional[str] = None
    fact_check_evidences: Optional[str] = None
    fact_check_challenge_history: Optional[str] = None
    is_anonymous: bool = False
    credibility_score: Optional[int] = None
    credibility_breakdown: Optional[str] = None
    detected_fallacies: Optional[str] = None
    sources_reputation: Optional[str] = None
    parent_id: Optional[int] = None
    steelman_summary: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class DebateRequest(BaseModel):
    topic: str
    stance: str
