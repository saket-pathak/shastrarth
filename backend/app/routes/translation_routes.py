from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/translate", tags=["Translation"])

class TranslationRequest(BaseModel):
    text: str
    target_language: str

@router.post("")
def translate_text(data: TranslationRequest):
    # Mock translation helper
    target = data.target_language.lower()
    if target in ["hindi", "hi"]:
        translated = f"[Translated to Hindi] {data.text} (अनुवादित)"
    elif target in ["spanish", "es"]:
        translated = f"[Translated to Spanish] {data.text} (traducido)"
    else:
        translated = f"[Translated to {data.target_language}] {data.text}"
    return {"original": data.text, "translated": translated, "language": data.target_language}
