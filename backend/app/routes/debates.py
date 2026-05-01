from fastapi import APIRouter

router = APIRouter()

debates = [
    {"id": 1, "title": "AI vs Humans"},
]

@router.get("/debates")
def get_debates():
    return debates

@router.post("/debates")
def create_debate(data: dict):
    new_id = len(debates) + 1
    debate = {
        "id": new_id,
        "title": data.get("title"),
        "description": data.get("description")
    }
    debates.append(debate)
    return debate

@router.get("/debates/{debate_id}")
def get_debate(debate_id: int):
    for d in debates:
        if d["id"] == debate_id:
            return d
    return {"error": "Debate not found"}