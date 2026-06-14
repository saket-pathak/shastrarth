from pydantic import BaseModel, ConfigDict

class NotificationResponse(BaseModel):
    id: int
    user_id: int
    message: str
    link: str
    read: bool

    model_config = ConfigDict(from_attributes=True)
