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

def evaluate_debate(arg1: str, arg2: str) -> dict:
    import json
    client = get_openai_client()
    prompt = f"""
    Compare these two arguments (or sets of arguments):

    PRO Side: {arg1}
    CON Side: {arg2}

    Please evaluate each side out of 10 points on the following criteria:
    - logic (coherence, lack of fallacies)
    - evidence (strength of supporting points, examples)
    - clarity (readability, structure)
    - persuasiveness (overall rhetoric)

    Calculate the total score for each side (sum of the 4 criteria, max 40).
    Decide the winner ("pro", "con", or "tie").
    Provide a brief reasoning/justification for your decision.

    You MUST return the response strictly as a JSON object with the following structure (no extra formatting or markdown blocks):
    {{
      "pro_scores": {{
        "logic": <integer 1-10>,
        "evidence": <integer 1-10>,
        "clarity": <integer 1-10>,
        "persuasiveness": <integer 1-10>,
        "total": <integer 4-40>
      }},
      "con_scores": {{
        "logic": <integer 1-10>,
        "evidence": <integer 1-10>,
        "clarity": <integer 1-10>,
        "persuasiveness": <integer 1-10>,
        "total": <integer 4-40>
      }},
      "winner": "pro" | "con" | "tie",
      "reasoning": "<brief explanation>"
    }}
    """
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            # Fallback in case of API exception
            return {
                "pro_scores": {"logic": 7, "evidence": 6, "clarity": 8, "persuasiveness": 7, "total": 28},
                "con_scores": {"logic": 7, "evidence": 7, "clarity": 7, "persuasiveness": 7, "total": 28},
                "winner": "tie",
                "reasoning": f"Fallback evaluation triggered due to an API error: {str(e)}"
            }
    else:
        # High quality dynamic mock based on input length/keywords
        pro_len = len(arg1)
        con_len = len(arg2)
        
        # Simple dynamic score calculation so it's not always the same
        pro_logic = min(10, max(5, int(pro_len / 40) + 4))
        con_logic = min(10, max(5, int(con_len / 40) + 4))
        
        # Count some "evidence" words
        evidence_words = ["evidence", "study", "research", "example", "percent", "%", "data", "report", "source"]
        pro_evidence_score = min(10, max(4, sum(1 for w in evidence_words if w in arg1.lower()) * 2 + 4))
        con_evidence_score = min(10, max(4, sum(1 for w in evidence_words if w in arg2.lower()) * 2 + 4))
        
        pro_clarity = min(10, max(6, 9 if len(arg1.split()) < 80 else 7))
        con_clarity = min(10, max(6, 9 if len(arg2.split()) < 80 else 7))
        
        pro_persuasive = min(10, max(5, int((pro_logic + pro_evidence_score) / 2)))
        con_persuasive = min(10, max(5, int((con_logic + con_evidence_score) / 2)))
        
        pro_total = pro_logic + pro_evidence_score + pro_clarity + pro_persuasive
        con_total = con_logic + con_evidence_score + con_clarity + con_persuasive
        
        if pro_total > con_total:
            winner = "pro"
            reason = "The Pro side presented more structured arguments with clearer examples and cohesive logic."
        elif con_total > pro_total:
            winner = "con"
            reason = "The Con side countered with superior emphasis on critical concerns, presenting more robust opposing points."
        else:
            winner = "tie"
            reason = "Both sides presented well-structured arguments with matching logic, resulting in a balanced tie."
            
        return {
            "pro_scores": {
                "logic": pro_logic,
                "evidence": pro_evidence_score,
                "clarity": pro_clarity,
                "persuasiveness": pro_persuasive,
                "total": pro_total
            },
            "con_scores": {
                "logic": con_logic,
                "evidence": con_evidence_score,
                "clarity": con_clarity,
                "persuasiveness": con_persuasive,
                "total": con_total
            },
            "winner": winner,
            "reasoning": f"[AI Mock Referee] {reason}"
        }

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

