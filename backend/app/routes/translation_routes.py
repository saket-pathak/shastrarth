from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.services.ai_service import translate_text as ai_translate_text

router = APIRouter(prefix="/translate", tags=["Translation"])

class TranslationRequest(BaseModel):
    text: str
    target_language: str

@router.post("")
def handle_translate(data: TranslationRequest):
    translated = ai_translate_text(data.text, data.target_language)
    return {"original": data.text, "translated": translated, "language": data.target_language}
