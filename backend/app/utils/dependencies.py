from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from jose import jwt, JWTError
import os
from app.config import SECRET_KEY, ALGORITHM

# Public routes that do not need token
PUBLIC_ROUTES = [
    "/",
    "/docs",
    "/openapi.json",
    "/auth/login",
    "/auth/register",
]

class AuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # Allowing public routes
        if path in PUBLIC_ROUTES:
            response = await call_next(request)
            return response

        # Authorization Header check
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return JSONResponse(
                status_code=401,
                content={"detail": "Authorization token missing"}
            )

        try:
            scheme, token = auth_header.split()
            if scheme.lower() != "bearer":
                return JSONResponse(
                    status_code=401,
                    content={"detail": "Invalid authentication scheme"}
                )
        except Exception:
            return JSONResponse(
                status_code=401,
                content={"detail": "Invalid authorization header format"}
            )

        # Verify JWT Token
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            request.state.user = payload
        except JWTError:
            return JSONResponse(
                status_code=401,
                content={"detail": "Invalid or expired token"}
            )

        response = await call_next(request)
        return response

