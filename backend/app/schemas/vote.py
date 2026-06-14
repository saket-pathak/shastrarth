from pydantic import BaseModel, ConfigDict

class VoteCreate(BaseModel):
    argument_id: int
    vote_type: str  # 'upvote' or 'downvote'

class VoteResponse(BaseModel):
    id: int
    user_id: int
    argument_id: int
    vote_type: str

    model_config = ConfigDict(from_attributes=True)
