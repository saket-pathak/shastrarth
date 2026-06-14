import time
from fastapi import Request, HTTPException

class RateLimiter:
    def __init__(self, requests_limit: int, window_seconds: int):
        self.requests_limit = requests_limit
        self.window_seconds = window_seconds
        # Maps client IP to a list of request timestamps
        self.history = {}

    def is_rate_limited(self, ip: str) -> bool:
        now = time.time()
        # Initialize client history if new
        if ip not in self.history:
            self.history[ip] = []
        
        # Filter timestamps outside the current window
        self.history[ip] = [t for t in self.history[ip] if now - t < self.window_seconds]
        
        # If requests exceed limit, trigger rate limiting
        if len(self.history[ip]) >= self.requests_limit:
            return True
            
        self.history[ip].append(now)
        return False

# Limit to 5 login attempts per 60 seconds per IP
login_limiter = RateLimiter(requests_limit=5, window_seconds=60)

def check_login_rate_limit(request: Request):
    client_ip = request.client.host if request.client else "127.0.0.1"
    if login_limiter.is_rate_limited(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Too many login attempts. Please try again in 1 minute."
        )
