from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.services.auth_service import register_user, authenticate_user
from jose import jwt
from app.config import SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user, error = register_user(db, user)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return db_user

@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user, error = authenticate_user(db, user)
    if error:
        raise HTTPException(status_code=401, detail=error)
    
    payload = {
        "user_id": db_user.id,
        "email": db_user.email
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return {"message": "Login Successful", "access_token": token, "token_type": "bearer"}
