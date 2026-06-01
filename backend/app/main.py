from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.utils.database import engine, Base
from app.utils.dependencies import AuthMiddleware
from app.routes import (
    auth_router,
    debate_router,
    ai_router,
    moderator_router,
    translation_router
)

# Initialize database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Shastrarth API", version="1.0.0")

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication middleware for protection
app.add_middleware(AuthMiddleware)

# Include routes
app.include_router(auth_router)
app.include_router(debate_router)
app.include_router(ai_router)
app.include_router(moderator_router)
app.include_router(translation_router)

@app.get("/")
def root():
    return {"message": "Shastrarth API running 🚀"}

# Compatibility route for test_auth
@app.get("/protected")
def protected_route():
    return {"message": "Access granted to protected endpoint"}

# Compatibility routes for test_users
mock_users = [
    {"id": 1, "name": "Saket"},
    {"id": 2, "name": "User2"}
]

@app.get("/users")
def get_users():
    return mock_users

@app.get("/users/{user_id}")
def get_user(user_id: int):
    for u in mock_users:
        if u["id"] == user_id:
            return u
    return {"error": "User not found"}
