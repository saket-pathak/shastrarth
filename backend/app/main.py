from fastapi import FastAPI
from app.routes import users, debates
from app.middleware.auth_middleware import AuthMiddleware

app = FastAPI()

# Add middleware
app.add_middleware(AuthMiddleware)

# Include routes
app.include_router(users.router)
app.include_router(debates.router)

@app.get("/")
def root():
    return {"message": "Shastrarth API running 🚀"}