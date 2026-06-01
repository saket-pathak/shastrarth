from sqlalchemy import Column, Integer, String, ForeignKey
from app.utils.database import Base

class Argument(Base):
    __tablename__ = "arguments"

    id = Column(Integer, primary_key=True, index=True)
    debate_id = Column(Integer, ForeignKey("debates.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    content = Column(String)
    stance = Column(String)  # 'pro' or 'con'
