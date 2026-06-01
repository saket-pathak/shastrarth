from sqlalchemy import Column, Integer, String, ForeignKey
from app.utils.database import Base

class Poll(Base):
    __tablename__ = "polls"

    id = Column(Integer, primary_key=True, index=True)
    debate_id = Column(Integer, ForeignKey("debates.id"))
    question = Column(String)
    options = Column(String)  # Stored as comma-separated options or JSON string
