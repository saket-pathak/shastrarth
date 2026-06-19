from sqlalchemy import Column, Integer, String, ForeignKey, Boolean
from app.utils.database import Base

class Argument(Base):
    __tablename__ = "arguments"

    id = Column(Integer, primary_key=True, index=True)
    debate_id = Column(Integer, ForeignKey("debates.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    username = Column(String, nullable=True)
    content = Column(String)
    stance = Column(String)  # 'pro' or 'con'
    is_flagged = Column(Boolean, default=False)
    flag_reason = Column(String, nullable=True)
    is_fact_checked = Column(Boolean, default=False)
    fact_check_status = Column(String, nullable=True)  # 'Verified', 'Disputed', 'Unverified'
    fact_check_details = Column(String, nullable=True)
    fact_check_evidences = Column(String, nullable=True)
    fact_check_challenge_history = Column(String, nullable=True)
    is_anonymous = Column(Boolean, default=False)
    anonymous_hash = Column(String, nullable=True)
    credibility_score = Column(Integer, nullable=True)
    credibility_breakdown = Column(String, nullable=True)
    detected_fallacies = Column(String, nullable=True)
    sources_reputation = Column(String, nullable=True)
    parent_id = Column(Integer, ForeignKey("arguments.id"), nullable=True)
    steelman_summary = Column(String, nullable=True)
