from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.schemas.user import UserCreate, UserLogin, UserResponse
from app.services.auth_service import register_user, authenticate_user
from jose import jwt
from app.config import SECRET_KEY, ALGORITHM
from app.utils.rate_limit import check_login_rate_limit

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user, error = register_user(db, user)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return db_user

@router.post("/login")
def login(user: UserLogin, request: Request, db: Session = Depends(get_db), _rate_limit = Depends(check_login_rate_limit)):
    db_user, error = authenticate_user(db, user)
    if error:
        raise HTTPException(status_code=401, detail=error)
    
    from datetime import datetime, timezone, timedelta
    
    payload = {
        "user_id": db_user.id,
        "email": db_user.email,
        "exp": datetime.now(timezone.utc) + timedelta(days=1)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return {"message": "Login Successful", "access_token": token, "token_type": "bearer"}
