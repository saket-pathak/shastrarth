from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.models.argument import Argument

router = APIRouter(prefix="/moderator", tags=["Moderator"])

class FlagRequest(BaseModel):
    argument_id: int
    reason: str

@router.post("/flag")
async def flag_argument(data: FlagRequest, db: Session = Depends(get_db)):
    arg = db.query(Argument).filter(Argument.id == data.argument_id).first()
    if not arg:
        raise HTTPException(status_code=404, detail="Argument not found")
    
    arg.is_flagged = True
    arg.flag_reason = data.reason
    db.commit()
    
    # Broadcast to WebSocket
    from app.services.socket_service import manager
    try:
        await manager.broadcast_to_debate(arg.debate_id, {
            "type": "flag_argument",
            "argument_id": arg.id,
            "is_flagged": True,
            "flag_reason": arg.flag_reason
        })
    except Exception:
        pass
        
    return {"message": f"Argument {data.argument_id} successfully flagged for review. Reason: {data.reason}"}

class FactCheckRequest(BaseModel):
    argument_id: int

@router.post("/fact-check")
async def fact_check_argument_endpoint(data: FactCheckRequest, db: Session = Depends(get_db)):
    arg = db.query(Argument).filter(Argument.id == data.argument_id).first()
    if not arg:
        raise HTTPException(status_code=404, detail="Argument not found")
        
    from app.services.ai_service import fact_check_argument
    import json
    result = fact_check_argument(arg.content)
    
    arg.is_fact_checked = True
    arg.fact_check_status = result.get("status", "Unverified")
    arg.fact_check_details = result.get("details", "")
    arg.fact_check_evidences = json.dumps(result.get("evidences", []))
    db.commit()
    
    from app.services.socket_service import manager
    try:
        await manager.broadcast_to_debate(arg.debate_id, {
            "type": "fact_check_update",
            "argument_id": arg.id,
            "is_fact_checked": True,
            "fact_check_status": arg.fact_check_status,
            "fact_check_details": arg.fact_check_details,
            "fact_check_evidences": arg.fact_check_evidences
        })
    except Exception:
        pass
        
    return {
        "argument_id": arg.id,
        "is_fact_checked": True,
        "fact_check_status": arg.fact_check_status,
        "fact_check_details": arg.fact_check_details,
        "fact_check_evidences": arg.fact_check_evidences
    }

class ChallengeRequest(BaseModel):
    argument_id: int
    user_message: str

@router.post("/challenge")
async def challenge_fact_check_endpoint(data: ChallengeRequest, db: Session = Depends(get_db)):
    arg = db.query(Argument).filter(Argument.id == data.argument_id).first()
    if not arg:
        raise HTTPException(status_code=404, detail="Argument not found")
    if not arg.is_fact_checked:
        raise HTTPException(status_code=400, detail="Argument has not been fact checked yet")
        
    import json
    try:
        history = json.loads(arg.fact_check_challenge_history) if arg.fact_check_challenge_history else []
    except Exception:
        history = []
        
    history.append({
        "role": "user",
        "content": data.user_message
    })
    
    from app.services.ai_service import evaluate_fact_check_challenge
    result = evaluate_fact_check_challenge(arg.content, arg.fact_check_status, history)
    
    history.append({
        "role": "ai",
        "conclusion": result["conclusion"],
        "content": result["reply"]
    })
    
    arg.fact_check_status = result["updated_status"]
    if result["conclusion"] == "Accept":
        arg.fact_check_details = f"Accepted Correction: {result['reply']}"
    else:
        arg.fact_check_details = result["reply"]
        
    arg.fact_check_challenge_history = json.dumps(history)
    db.commit()
    
    from app.services.socket_service import manager
    try:
        await manager.broadcast_to_debate(arg.debate_id, {
            "type": "fact_check_update",
            "argument_id": arg.id,
            "is_fact_checked": True,
            "fact_check_status": arg.fact_check_status,
            "fact_check_details": arg.fact_check_details,
            "fact_check_evidences": arg.fact_check_evidences,
            "fact_check_challenge_history": arg.fact_check_challenge_history
        })
    except Exception:
        pass
        
    return {
        "argument_id": arg.id,
        "is_fact_checked": True,
        "fact_check_status": arg.fact_check_status,
        "fact_check_details": arg.fact_check_details,
        "fact_check_evidences": arg.fact_check_evidences,
        "fact_check_challenge_history": arg.fact_check_challenge_history
    }

