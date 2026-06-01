import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./shastrarth.db")
SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60
