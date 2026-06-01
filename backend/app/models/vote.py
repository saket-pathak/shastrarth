from sqlalchemy import Column, Integer, String, ForeignKey
from app.utils.database import Base

class Vote(Base):
    __tablename__ = "votes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    argument_id = Column(Integer, ForeignKey("arguments.id"))
    vote_type = Column(String)  # 'upvote' or 'downvote'
