from pydantic import BaseModel

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    link: str
    read: bool

    class Config:
        from_attributes = True
