from fastapi import APIRouter, Depends
from app.schemas.debate import DebateRequest
from app.services.ai_service import generate_argument, evaluate_debate, suggest_community
from pydantic import BaseModel

router = APIRouter(prefix="/ai", tags=["AI"])

class EvaluationRequest(BaseModel):
    argument_a: str
    argument_b: str

class SuggestCommunityRequest(BaseModel):
    topics: str
    level: str

@router.post("/generate")
def generate(data: DebateRequest):
    argument = generate_argument(data.topic, data.stance)
    return {"argument": argument}

@router.post("/evaluate")
def evaluate(data: EvaluationRequest):
    result = evaluate_debate(data.argument_a, data.argument_b)
    return {"evaluation": result}

@router.post("/suggest-community")
def suggest_community_route(data: SuggestCommunityRequest):
    suggestion = suggest_community(data.topics, data.level)
    return {"suggestion": suggestion}

