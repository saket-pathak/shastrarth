# backend/app/main.py

from fastapi import FastAPI
from app.auth import router as auth_router

app = FastAPI(title="Shastrarth AI Backend")

app.include_router(auth_router)

@app.get("/")
def home():
    return {"message": "Welcome to Shastrarth AI API"}
