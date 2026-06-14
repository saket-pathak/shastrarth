import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./shastrarth.db")
SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173").split(",")
