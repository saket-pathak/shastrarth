from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.utils.database import get_db
from app.schemas.debate import DebateCreate, DebateResponse
from app.services.debate_service import get_all_debates, create_debate, get_debate_by_id
from typing import List

router = APIRouter(prefix="/debates", tags=["Debates"])

@router.get("", response_model=List[DebateResponse])
def read_debates(db: Session = Depends(get_db)):
    debates = get_all_debates(db)
    return debates

@router.post("", response_model=DebateResponse)
def add_debate(debate: DebateCreate, db: Session = Depends(get_db)):
    # We can fetch the user ID from request state if authenticated
    return create_debate(db, debate)

@router.get("/{debate_id}", response_model=DebateResponse)
def read_debate(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    return db_debate

@router.get("/{debate_id}/perspectives")
def read_debate_perspectives(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    
    from app.services.ai_service import generate_perspectives
    perspectives = generate_perspectives(db_debate.title, db_debate.description)
    return {"topic": db_debate.title, "perspectives": perspectives}


from pydantic import BaseModel
from typing import Optional
from fastapi import Request

class InviteRequest(BaseModel):
    email: str
    custom_message: Optional[str] = None

@router.post("/{debate_id}/invite")
def invite_user(debate_id: int, invite_data: InviteRequest, request: Request, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    
    # Get current user from request state
    user = getattr(request.state, "user", None)
    sender_name = user.get("email", "A Shastrarth user") if user else "A Shastrarth user"
    if user and "@" in sender_name:
        sender_name = sender_name.split("@")[0]
        
    # Check if user exists with target email
    from app.models.user import User
    from app.models.notification import Notification
    recipient = db.query(User).filter(User.email == invite_data.email).first()
    
    if recipient:
        # Generate internal notification
        msg = f"{sender_name} invited you to see: '{db_debate.title}'"
        notif = Notification(
            user_id=recipient.id,
            message=msg,
            link=f"/debates/{debate_id}",
            read=False
        )
        db.add(notif)
        db.commit()
        
    # Outgoing Simulated Email delivery
    import smtplib
    from email.mime.text import MIMEText
    import os
    
    invite_link = f"http://localhost:5173/debates/{debate_id}"
    custom_msg = invite_data.custom_message or ""
    
    print("\n" + "="*60)
    print("📧 OUTGOING EMAIL REMINDER (SIMULATED)")
    print(f"To: {invite_data.email}")
    print(f"Subject: Join the debate: \"{db_debate.title}\" on Shastrarth!")
    print("-"*60)
    print(f"Hello,\n\n{sender_name} has invited you to view/participate in the debate room:")
    print(f"👉 \"{db_debate.title}\"")
    if custom_msg:
        print(f"\nPersonal Message:\n\"{custom_msg}\"")
    print(f"\nClick here to join the discussion: {invite_link}")
    print("="*60 + "\n")
    
    if smtp_server and smtp_user and smtp_password:
        try:
            msg_body = (
                f"Hello,\n\n{sender_name} has invited you to participate in the Shastrarth debate room: '{db_debate.title}'.\n"
                f"{f'Personal Message: {custom_msg}' if custom_msg else ''}\n"
                f"Link: {invite_link}"
            )
            msg = MIMEText(msg_body)
            msg['Subject'] = f"Join Shastrarth Debate: {db_debate.title}"
            msg['From'] = smtp_user
            msg['To'] = invite_data.email
            
            with smtplib.SMTP(smtp_server, int(smtp_port)) as server:
                server.starttls()
                server.login(smtp_user, smtp_password)
                server.send_message(msg)
            print("[EMAIL SERVICE] Real email sent successfully.")
        except Exception as e:
            print(f"[EMAIL SERVICE] Failed to send real email: {e}")
            
    return {"message": "Reminder sent successfully"}

from app.schemas.debate import ArgumentCreate, ArgumentResponse
from app.services.debate_service import get_arguments_by_debate, create_argument

@router.get("/{debate_id}/arguments", response_model=List[ArgumentResponse])
def read_debate_arguments(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    arguments = get_arguments_by_debate(db, debate_id)
    
    from app.models.user import User
    response_args = []
    for arg in arguments:
        username = arg.username
        if not username:
            if arg.user_id:
                user = db.query(User).filter(User.id == arg.user_id).first()
                if user:
                    username = user.username
            if not username:
                username = "Anonymous"
        
        # Double check: if anonymous, user_id must be None
        ret_user_id = None if arg.is_anonymous else arg.user_id
        ret_username = "Anonymous" if arg.is_anonymous else username

        # Lazy-load/lazy-calculate credibility score if not set
        if arg.credibility_score is None:
            from app.services.ai_service import calculate_credibility_score
            import json
            try:
                cred = calculate_credibility_score(arg.content)
                arg.credibility_score = cred["total_score"]
                arg.credibility_breakdown = json.dumps(cred)
                db.commit()
            except Exception:
                pass

        # Lazy-load/lazy-calculate fallacies if not set
        if arg.detected_fallacies is None:
            from app.services.ai_service import detect_fallacies
            import json
            try:
                fallacies = detect_fallacies(arg.content)
                arg.detected_fallacies = json.dumps(fallacies)
                db.commit()
            except Exception:
                pass

        # Lazy-load/lazy-calculate sources if not set
        if arg.sources_reputation is None:
            from app.services.ai_service import analyze_sources_reputation
            import json
            try:
                sources = analyze_sources_reputation(arg.content)
                arg.sources_reputation = json.dumps(sources)
                db.commit()
            except Exception:
                pass

        response_args.append(ArgumentResponse(
            id=arg.id,
            debate_id=arg.debate_id,
            user_id=ret_user_id,
            username=ret_username,
            content=arg.content,
            stance=arg.stance,
            is_flagged=bool(arg.is_flagged),
            flag_reason=arg.flag_reason,
            is_fact_checked=bool(arg.is_fact_checked),
            fact_check_status=arg.fact_check_status,
            fact_check_details=arg.fact_check_details,
            fact_check_evidences=arg.fact_check_evidences,
            fact_check_challenge_history=arg.fact_check_challenge_history,
            is_anonymous=bool(arg.is_anonymous),
            credibility_score=arg.credibility_score,
            credibility_breakdown=arg.credibility_breakdown,
            detected_fallacies=arg.detected_fallacies,
            sources_reputation=arg.sources_reputation,
            parent_id=arg.parent_id,
            steelman_summary=arg.steelman_summary
        ))
    return response_args

class ArgumentCreateInput(BaseModel):
    content: str
    stance: str
    username: Optional[str] = None
    is_anonymous: Optional[bool] = False
    devils_advocate: Optional[bool] = True
    parent_id: Optional[int] = None
    steelman_summary: Optional[str] = None

@router.post("/{debate_id}/arguments", response_model=ArgumentResponse)
async def post_debate_argument(debate_id: int, arg_data: ArgumentCreateInput, request: Request, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
    
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    
    is_anon = bool(arg_data.is_anonymous)
    anon_hash = None
    
    if is_anon:
        if user_id:
            import hashlib
            from app.config import SECRET_KEY
            anon_hash = hashlib.sha256(f"{user_id}:{SECRET_KEY}".encode()).hexdigest()
        req_username = "Anonymous"
        save_user_id = None
    else:
        # Determine default username if not specified
        req_username = arg_data.username
        if not req_username and user_id:
            from app.models.user import User
            db_user = db.query(User).filter(User.id == user_id).first()
            if db_user:
                req_username = db_user.username
        save_user_id = user_id
    
    # Only enforce steelman check for human users (exclude AI bots)
    is_bot = (req_username in ["Devil's Advocate (AI)", "Socrates-Bot (AI)"]) or (arg_data.username in ["Devil's Advocate (AI)", "Socrates-Bot (AI)"])
    if arg_data.stance == 'con' and not is_bot:
        target_content = ""
        if arg_data.parent_id:
            from app.models.argument import Argument as DBArgument
            parent_arg = db.query(DBArgument).filter(DBArgument.id == arg_data.parent_id).first()
            if not parent_arg:
                raise HTTPException(status_code=404, detail="Parent argument not found")
            target_content = parent_arg.content
        else:
            target_content = f"{db_debate.title}. {db_debate.description or ''}"
            
        if not arg_data.steelman_summary or not arg_data.steelman_summary.strip():
            raise HTTPException(status_code=400, detail="Steelman summary is required before opposing an argument or topic. Please demonstrate you understand their position by summarizing it.")
            
        from app.services.ai_service import verify_steelman
        verify_res = verify_steelman(target_content, arg_data.steelman_summary)
        if not verify_res.get("valid", False):
            raise HTTPException(status_code=400, detail=f"Steelman verification failed: {verify_res.get('reason', 'Invalid summary.')}")
    
    arg_create = ArgumentCreate(
        debate_id=debate_id,
        content=arg_data.content,
        stance=arg_data.stance,
        username=req_username,
        is_anonymous=is_anon,
        parent_id=arg_data.parent_id,
        steelman_summary=arg_data.steelman_summary
    )
    new_arg = create_argument(
        db, 
        arg_create, 
        user_id=save_user_id, 
        username=req_username, 
        anonymous_hash=anon_hash, 
        is_anonymous=is_anon
    )
    
    resp = ArgumentResponse(
        id=new_arg.id,
        debate_id=new_arg.debate_id,
        user_id=new_arg.user_id,
        username=new_arg.username or "Anonymous",
        content=new_arg.content,
        stance=new_arg.stance,
        is_flagged=bool(new_arg.is_flagged),
        flag_reason=new_arg.flag_reason,
        is_fact_checked=bool(new_arg.is_fact_checked),
        fact_check_status=new_arg.fact_check_status,
        fact_check_details=new_arg.fact_check_details,
        fact_check_evidences=new_arg.fact_check_evidences,
        fact_check_challenge_history=new_arg.fact_check_challenge_history,
        is_anonymous=bool(new_arg.is_anonymous),
        credibility_score=new_arg.credibility_score,
        credibility_breakdown=new_arg.credibility_breakdown,
        detected_fallacies=new_arg.detected_fallacies,
        sources_reputation=new_arg.sources_reputation,
        parent_id=new_arg.parent_id,
        steelman_summary=new_arg.steelman_summary
    )
    
    # Broadcast WebSocket update
    from app.services.socket_service import manager
    import json
    try:
        await manager.broadcast_to_debate(debate_id, {
            "type": "new_argument",
            "argument": json.loads(resp.model_dump_json())
        })
    except Exception:
        pass

    # Check for Devil's Advocate trigger
    if arg_data.devils_advocate and req_username not in ["Devil's Advocate (AI)", "Socrates-Bot (AI)"]:
        from app.services.debate_service import get_arguments_by_debate
        from app.services.ai_service import generate_argument
        
        arguments = [a for a in get_arguments_by_debate(db, debate_id) if a.parent_id == arg_data.parent_id]
        if len(arguments) >= 3:
            last_three = arguments[-3:]
            stances = [a.stance for a in last_three]
            usernames = [a.username for a in last_three]
            
            bot_names = ["Devil's Advocate (AI)", "Socrates-Bot (AI)"]
            if (len(set(stances)) == 1) and not any(u in bot_names for u in usernames):
                consensus_stance = stances[0]
                opposite_stance = "con" if consensus_stance == "pro" else "pro"
                
                # Generate opposing argument
                topic_title = db_debate.title
                devils_content = generate_argument(topic_title, opposite_stance)
                
                if not devils_content.startswith("[AI Fallback]"):
                    devils_content = f"As the Devil's Advocate, I challenge the consensus. Even if we agree on the benefits, we must address the opposing concerns: {devils_content}"
                else:
                    devils_content = f"As the Devil's Advocate, I challenge the consensus. Opposing perspective: Over-reliance or unchecked adoption of this view raises serious concerns."
                
                arg_create_da = ArgumentCreate(
                    debate_id=debate_id,
                    content=devils_content,
                    stance=opposite_stance,
                    username="Devil's Advocate (AI)",
                    is_anonymous=False,
                    parent_id=arg_data.parent_id
                )
                new_arg_da = create_argument(
                    db,
                    arg_create_da,
                    user_id=None,
                    username="Devil's Advocate (AI)",
                    anonymous_hash=None,
                    is_anonymous=False
                )
                
                resp_da = ArgumentResponse(
                    id=new_arg_da.id,
                    debate_id=new_arg_da.debate_id,
                    user_id=new_arg_da.user_id,
                    username=new_arg_da.username,
                    content=new_arg_da.content,
                    stance=new_arg_da.stance,
                    is_flagged=bool(new_arg_da.is_flagged),
                    flag_reason=new_arg_da.flag_reason,
                    is_fact_checked=bool(new_arg_da.is_fact_checked),
                    fact_check_status=new_arg_da.fact_check_status,
                    fact_check_details=new_arg_da.fact_check_details,
                    fact_check_evidences=new_arg_da.fact_check_evidences,
                    fact_check_challenge_history=new_arg_da.fact_check_challenge_history,
                    is_anonymous=bool(new_arg_da.is_anonymous),
                    credibility_score=new_arg_da.credibility_score,
                    credibility_breakdown=new_arg_da.credibility_breakdown,
                    detected_fallacies=new_arg_da.detected_fallacies,
                    sources_reputation=new_arg_da.sources_reputation,
                    parent_id=new_arg_da.parent_id,
                    steelman_summary=new_arg_da.steelman_summary
                )
                
                try:
                    await manager.broadcast_to_debate(debate_id, {
                        "type": "new_argument",
                        "argument": json.loads(resp_da.model_dump_json())
                    })
                except Exception:
                    pass
        
    return resp

# GET /debates/{debate_id}/poll
@router.get("/{debate_id}/poll")
def get_debate_poll(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
        
    from app.models.audience_vote import AudienceVote
    pro_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "pro").count()
    con_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "con").count()
    undecided_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "undecided").count()
    
    return {
        "pro": pro_count + 15,
        "con": con_count + 12,
        "undecided": undecided_count + 8
    }

class PollVoteInput(BaseModel):
    stance: str  # 'pro', 'con', or 'undecided'

# POST /debates/{debate_id}/poll/vote
@router.post("/{debate_id}/poll/vote")
async def vote_debate_poll(debate_id: int, vote_data: PollVoteInput, request: Request, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
        
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
        
    from app.models.audience_vote import AudienceVote
    db_vote = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.user_id == user_id).first()
    if db_vote:
        db_vote.stance = vote_data.stance
    else:
        db_vote = AudienceVote(debate_id=debate_id, user_id=user_id, stance=vote_data.stance)
        db.add(db_vote)
        
    db.commit()
    
    pro_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "pro").count()
    con_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "con").count()
    undecided_count = db.query(AudienceVote).filter(AudienceVote.debate_id == debate_id, AudienceVote.stance == "undecided").count()
    
    votes_summary = {
        "pro": pro_count + 15,
        "con": con_count + 12,
        "undecided": undecided_count + 8
    }
    
    from app.services.socket_service import manager
    await manager.broadcast_to_debate(debate_id, {
        "type": "poll_update",
        "votes": votes_summary
    })
    
    return {"message": "Vote registered successfully", "votes": votes_summary}


from app.models.opinion_evolution import OpinionEvolution

class OpinionEvolutionInput(BaseModel):
    stage: str
    position: str
    reason: Optional[str] = None
    trigger_argument_id: Optional[int] = None

@router.post("/{debate_id}/opinion-evolution")
async def add_opinion_evolution(debate_id: int, input_data: OpinionEvolutionInput, request: Request, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
        
    user = getattr(request.state, "user", None)
    user_id = user.get("user_id") if user else None
    
    username = None
    if user_id:
        from app.models.user import User
        db_user = db.query(User).filter(User.id == user_id).first()
        if db_user:
            username = db_user.username
            
    record = OpinionEvolution(
        debate_id=debate_id,
        user_id=user_id,
        username=username or "Anonymous",
        stage=input_data.stage,
        position=input_data.position,
        reason=input_data.reason,
        trigger_argument_id=input_data.trigger_argument_id
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    
    try:
        from app.services.socket_service import manager
        await manager.broadcast_to_debate(debate_id, {
            "type": "opinion_evolution_update",
            "record": {
                "id": record.id,
                "debate_id": record.debate_id,
                "user_id": record.user_id,
                "username": record.username,
                "stage": record.stage,
                "position": record.position,
                "reason": record.reason,
                "trigger_argument_id": record.trigger_argument_id
            }
        })
    except Exception:
        pass
        
    return record

@router.get("/{debate_id}/opinion-evolution")
def read_opinion_evolutions(debate_id: int, db: Session = Depends(get_db)):
    db_debate = get_debate_by_id(db, debate_id)
    if not db_debate:
        raise HTTPException(status_code=404, detail="Debate not found")
        
    records = db.query(OpinionEvolution).filter(OpinionEvolution.debate_id == debate_id).all()
    return records

