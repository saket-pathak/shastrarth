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
    
    # Real SMTP delivery fallback
    smtp_server = os.getenv("SMTP_SERVER")
    smtp_port = os.getenv("SMTP_PORT", 587)
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")
    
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
