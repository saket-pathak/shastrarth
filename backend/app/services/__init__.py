from app.services.auth_service import register_user, authenticate_user
from app.services.debate_service import get_all_debates, create_debate, get_debate_by_id, get_arguments_by_debate, create_argument
from app.services.ai_service import generate_argument, evaluate_debate, suggest_community
from app.services.socket_service import manager

