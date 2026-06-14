from sqlalchemy import Column, Integer, String, ForeignKey
from app.utils.database import Base

class AudienceVote(Base):
    __tablename__ = "audience_votes"

    id = Column(Integer, primary_key=True, index=True)
    debate_id = Column(Integer, ForeignKey("debates.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    stance = Column(String)  # 'pro', 'con', or 'undecided'
