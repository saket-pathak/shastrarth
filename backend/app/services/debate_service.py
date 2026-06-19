from sqlalchemy.orm import Session
from app.models.debate import Debate
from app.models.argument import Argument
from app.schemas.debate import DebateCreate, ArgumentCreate

def get_all_debates(db: Session):
    return db.query(Debate).all()

def create_debate(db: Session, debate_data: DebateCreate, creator_id: int = None):
    new_debate = Debate(
        title=debate_data.title,
        description=debate_data.description,
        creator_id=creator_id
    )
    db.add(new_debate)
    db.commit()
    db.refresh(new_debate)
    return new_debate

def get_debate_by_id(db: Session, debate_id: int):
    return db.query(Debate).filter(Debate.id == debate_id).first()

def get_arguments_by_debate(db: Session, debate_id: int):
    return db.query(Argument).filter(Argument.debate_id == debate_id).all()

def create_argument(db: Session, arg_data: ArgumentCreate, user_id: int = None, username: str = None, anonymous_hash: str = None, is_anonymous: bool = False):
    from app.services.ai_service import calculate_credibility_score, detect_fallacies, analyze_sources_reputation
    import json
    
    cred = calculate_credibility_score(arg_data.content)
    fallacies = detect_fallacies(arg_data.content)
    sources = analyze_sources_reputation(arg_data.content)
    
    new_arg = Argument(
        debate_id=arg_data.debate_id,
        content=arg_data.content,
        stance=arg_data.stance,
        user_id=user_id,
        username=username or arg_data.username,
        is_anonymous=is_anonymous,
        anonymous_hash=anonymous_hash,
        credibility_score=cred["total_score"],
        credibility_breakdown=json.dumps(cred),
        detected_fallacies=json.dumps(fallacies),
        sources_reputation=json.dumps(sources),
        parent_id=arg_data.parent_id,
        steelman_summary=arg_data.steelman_summary
    )
    db.add(new_arg)
    db.commit()
    db.refresh(new_arg)
    return new_arg
