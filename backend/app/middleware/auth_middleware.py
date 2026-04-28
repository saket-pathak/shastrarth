from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from jose import jwt, JWTError
import os

# Secret key and algorithm
SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"

# Public routes that do not need token
PUBLIC_ROUTES = [
    "/",
    "/docs",
    "/openapi.json",
    "/login",
    "/register",
]

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # Allowing public routes
        if path in PUBLIC_ROUTES:
            response = await call_next(request)
            return response

        # this is the Authorization Header
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            raise HTTPException(
                status_code=401,
                detail="Authorization token missing"
            )

        # Expected format: Bearer <token>
        try:
            scheme, token = auth_header.split()
            if scheme.lower() != "bearer":
                raise HTTPException(
                    status_code=401,
                    detail="Invalid authentication scheme"
                )
        except:
            raise HTTPException(
                status_code=401,
                detail="Invalid authorization header format"
            )

        # Verify JWT Token
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            request.state.user = payload
        except JWTError:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired token"
            )

        response = await call_next(request)
        return response
