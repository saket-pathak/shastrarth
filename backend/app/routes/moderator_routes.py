from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/moderator", tags=["Moderator"])

class FlagRequest(BaseModel):
    argument_id: int
    reason: str

@router.post("/flag")
def flag_argument(data: FlagRequest):
    return {"message": f"Argument {data.argument_id} successfully flagged for review. Reason: {data.reason}"}
