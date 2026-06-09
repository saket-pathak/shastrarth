from sqlalchemy import Column, Integer, String, Boolean
from app.utils.database import Base

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    message = Column(String)
    link = Column(String)
    read = Column(Boolean, default=False)
