from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.schemas.debate import DebateCreate, DebateResponse
from app.services.debate_service import get_all_debates, create_debate, get_debate_by_id
from typing import List

router = APIRouter(prefix="/debates", tags=["Debates"])

@router.get("", response_model=List[DebateResponse])
def read_debates(db: Session = Depends(get_db)):
    debates = get_all_debates(db)
    return debates

@router.post("", response_model=DebateResponse)
def add_debate(debate: DebateCreate, db: Session = Depends(get_db)):
    # We can fetch the user ID from request state if authenticated
    return create_debate(db, debate)

@router.get("/{debate_id}", response_model=DebateResponse)
def read_debate(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    return db_debate
