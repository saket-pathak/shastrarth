from fastapi import APIRouter

router = APIRouter()
@router.post("/generate")
def generate(data: DebateRequest):
    return generate_argument(data.topic, data.stance)