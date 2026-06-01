from fastapi import APIRouter, Depends
from app.schemas.debate import DebateRequest
from app.services.ai_service import generate_argument, evaluate_debate
from pydantic import BaseModel

router = APIRouter(prefix="/ai", tags=["AI"])

class EvaluationRequest(BaseModel):
    argument_a: str
    argument_b: str

@router.post("/generate")
def generate(data: DebateRequest):
    argument = generate_argument(data.topic, data.stance)
    return {"argument": argument}

@router.post("/evaluate")
def evaluate(data: EvaluationRequest):
    result = evaluate_debate(data.argument_a, data.argument_b)
    return {"evaluation": result}
