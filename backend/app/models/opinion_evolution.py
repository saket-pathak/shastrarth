from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
import datetime
from app.utils.database import Base

class OpinionEvolution(Base):
    __tablename__ = "opinion_evolutions"

    id = Column(Integer, primary_key=True, index=True)
    debate_id = Column(Integer, ForeignKey("debates.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    username = Column(String, nullable=True)
    stage = Column(String)  # "Initial Position", "After Evidence", "After Counterargument", "Final Stance"
    position = Column(String)  # "Strongly Against", "Slightly Against", "Neutral", "Slightly Supportive", "Strongly Supportive"
    reason = Column(String, nullable=True)
    trigger_argument_id = Column(Integer, ForeignKey("arguments.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
