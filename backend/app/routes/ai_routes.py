from fastapi import APIRouter, Depends
from app.schemas.debate import DebateRequest
from app.services.ai_service import generate_argument, evaluate_debate, suggest_community, chat_with_assistant
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter(prefix="/ai", tags=["AI"])

class EvaluationRequest(BaseModel):
    argument_a: str
    argument_b: str

class SuggestCommunityRequest(BaseModel):
    topics: str
    level: str

class ChatMessage(BaseModel):
    role: str
    content: str

class AssistantChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    current_path: str = "/"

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

@router.post("/assistant")
def assistant_chat(data: AssistantChatRequest):
    # Convert list of ChatMessage pydantic objects to dicts
    history_dicts = [{"role": msg.role, "content": msg.content} for msg in data.history]
    result = chat_with_assistant(data.message, history_dicts, data.current_path)
    return result

