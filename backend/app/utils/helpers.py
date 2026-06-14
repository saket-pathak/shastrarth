import bcrypt
import hashlib

def hash_password(password: str) -> str:
    # Hash password using bcrypt
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # Check if it's a legacy SHA-256 hash (bcrypt hashes start with $2b$ or $2a$)
    if not (hashed_password.startswith('$2b$') or hashed_password.startswith('$2a$')):
        # Legacy check
        legacy_hash = hashlib.sha256(plain_password.encode()).hexdigest()
        return legacy_hash == hashed_password
    
    # Modern check
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
