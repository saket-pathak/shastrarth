from fastapi import APIRouter

router = APIRouter()

# Dummy data for now
users = [
    {"id": 1, "name": "Saket"},
    {"id": 2, "name": "User2"}
]

@router.get("/users")
def get_users():
    return users

@router.get("/users/{user_id}")
def get_user(user_id: int):
    for user in users:
        if user["id"] == user_id:
            return user
    return {"error": "User not found"}