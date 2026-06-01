import os
from openai import OpenAI

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

def get_openai_client():
    if OPENAI_API_KEY:
        return OpenAI(api_key=OPENAI_API_KEY)
    # Check if key is in config or environment fallback
    try:
        return OpenAI()
    except:
        return None

def generate_argument(topic: str, stance: str) -> str:
    client = get_openai_client()
    if client:
        try:
            prompt = f"Give a strong argument for {stance} on topic: {topic}"
            response = client.chat.completions.create(
                model="gpt-4-mini" or "gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"[AI Fallback] Argument in favor of {stance} on '{topic}'. (Error: {str(e)})"
    else:
        # High quality static fallback for demonstration
        if stance.lower() == "pro":
            return f"Proponent View on '{topic}': AI tools democratize access to education by providing personalized tutoring, scalable resources, and 24/7 assistance tailored to individual learning styles."
        else:
            return f"Opposition View on '{topic}': Over-reliance on AI models may stifle students' critical thinking and research skills, while raising concerns about data privacy and classroom equity."

def evaluate_debate(arg1: str, arg2: str) -> str:
    client = get_openai_client()
    prompt = f"""
    Compare these two arguments:

    A: {arg1}
    B: {arg2}

    Judge based on:
    - Logic
    - Evidence
    - Clarity

    Give winner and reason.
    """
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"[AI Fallback Evaluation] Evaluated arguments. Tie due to balanced logic. (Error: {str(e)})"
    else:
        return "[AI Mock Evaluation]\n\nWinner: Tie\n\nReason: Both arguments demonstrate strong logical points. The Pro argument highlights efficiency and democratization of learning, whereas the Contra argument highlights long-term cognitive skill development and data safety."

def suggest_community(topics: str, level: str) -> str:
    client = get_openai_client()
    prompt = f"""
    The user is looking for a debate/discussion community to join on the platform.
    Preferred Topics/Interests: {topics}
    User's Knowledge Level: {level}

    Please suggest 2 tailored community names with:
    1. Community Name (make it sound professional and scenic, e.g., "The Obsidian Forum", "Socratic Grove")
    2. One-sentence description of the community's theme.
    3. Why it fits the user's knowledge level ({level}) and interest.
    
    Structure the response clearly. Keep it concise.
    """
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"[AI Fallback Suggestion]\n\n**1. Socratic Grove (Level: {level})**\n*Theme:* A quiet space to discuss foundational logic.\n*Fit:* Matches your '{level}' level in '{topics}'."
    else:
        clean_topics = topics.strip() or "Philosophy & Science"
        return f"**1. The Jade Academy (Level: {level})**\n*Theme:* A scenic intellectual space focusing on logic, methodology, and {clean_topics}.\n*Fit:* Tailored for your {level} understanding to help build robust foundational arguments.\n\n**2. Socratic Grove ({clean_topics})**\n*Theme:* Ambient debate rooms covering deep social, philosophical, and technological paradigms.\n*Fit:* Offers structured topics matching your interest in {clean_topics} at a comfortable {level} pace."

