from pydantic import BaseModel

class VoteCreate(BaseModel):
    argument_id: int
    vote_type: str  # 'upvote' or 'downvote'

class VoteResponse(BaseModel):
    id: int
    user_id: int
    argument_id: int
    vote_type: str

    class Config:
        from_attributes = True
