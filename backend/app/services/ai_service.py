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

    Also, perform a cognitive bias analysis for both sides.
    Specifically check for the presence of:
    1. Confirmation Bias (favoring information that confirms existing beliefs while ignoring counter-evidence)
    2. Selection Bias (drawing conclusions from a non-representative sample of data/examples)
    3. Survivorship Bias (focusing on successful outcomes/survivors while ignoring failures/discontinued cases)
    
    Indicate if any of these biases are detected. Keep descriptions brief and focused on constructive awareness rather than criticism.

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
      "reasoning": "<brief explanation>",
      "detected_biases": {{
        "pro": [
          {{
            "bias_type": "Confirmation Bias" | "Selection Bias" | "Survivorship Bias",
            "detected": true | false,
            "description": "<brief feedback on how it manifested, or empty string if not detected>"
          }}
        ],
        "con": [
          {{
            "bias_type": "Confirmation Bias" | "Selection Bias" | "Survivorship Bias",
            "detected": true | false,
            "description": "<brief feedback on how it manifested, or empty string if not detected>"
          }}
        ]
      }}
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
                "reasoning": f"Fallback evaluation triggered due to an API error: {str(e)}",
                "detected_biases": {
                    "pro": [
                        {"bias_type": "Confirmation Bias", "detected": False, "description": ""},
                        {"bias_type": "Selection Bias", "detected": False, "description": ""},
                        {"bias_type": "Survivorship Bias", "detected": False, "description": ""}
                    ],
                    "con": [
                        {"bias_type": "Confirmation Bias", "detected": False, "description": ""},
                        {"bias_type": "Selection Bias", "detected": False, "description": ""},
                        {"bias_type": "Survivorship Bias", "detected": False, "description": ""}
                    ]
                }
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
            
        pro_biases = []
        con_biases = []
        
        # Confirmation Bias detection logic based on text
        pro_has_confirm = "only" in arg1.lower() or "always" in arg1.lower() or len(arg1) < 150
        con_has_confirm = "only" in arg2.lower() or "always" in arg2.lower() or len(arg2) < 150
        
        pro_biases.append({
            "bias_type": "Confirmation Bias",
            "detected": pro_has_confirm,
            "description": "Arguments rely on absolute assertions without addressing the counter-evidence presented by the opposition." if pro_has_confirm else ""
        })
        con_biases.append({
            "bias_type": "Confirmation Bias",
            "detected": con_has_confirm,
            "description": "Focuses heavily on opposing facts without acknowledging potential consensus or middle ground." if con_has_confirm else ""
        })

        # Selection Bias
        pro_has_select = "example" in arg1.lower() or "instance" in arg1.lower()
        con_has_select = "example" in arg2.lower() or "instance" in arg2.lower()
        pro_biases.append({
            "bias_type": "Selection Bias",
            "detected": pro_has_select,
            "description": "Selected specific examples that support the stance, which may not be fully representative of the topic's overall complexity." if pro_has_select else ""
        })
        con_biases.append({
            "bias_type": "Selection Bias",
            "detected": con_has_select,
            "description": "Highlighted selective negative outliers or failed implementations to characterize the entire premise." if con_has_select else ""
        })

        # Survivorship Bias
        pro_has_survive = "succeed" in arg1.lower() or "successful" in arg1.lower() or "survive" in arg1.lower()
        con_has_survive = "fail" in arg2.lower() or "collapse" in arg2.lower() or "survive" in arg2.lower()
        pro_biases.append({
            "bias_type": "Survivorship Bias",
            "detected": pro_has_survive,
            "description": "Focuses primarily on prominent successes or surviving systems while overlooking those that failed or were phased out." if pro_has_survive else ""
        })
        con_biases.append({
            "bias_type": "Survivorship Bias",
            "detected": con_has_survive,
            "description": "Focuses on famous failed experiments or collapses, ignoring systems that quietly continue to operate successfully." if con_has_survive else ""
        })
            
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
            "reasoning": f"[AI Mock Referee] {reason}",
            "detected_biases": {
                "pro": pro_biases,
                "con": con_biases
            }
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

def translate_text(text: str, target_language: str) -> str:
    client = get_openai_client()
    if client:
        try:
            prompt = f"Translate the following text to {target_language}. Return only the translated text, with no extra formatting, explanations, or quotes:\n\n{text}"
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content.strip()
        except Exception:
            # Fallback to local mock on failure
            pass
    # Fallback mock logic
    target = target_language.lower()
    if target in ["hindi", "hi"]:
        return f"[Translated to Hindi] {text} (अनुवादित)"
    elif target in ["spanish", "es"]:
        return f"[Translated to Spanish] {text} (traducido)"
    else:
        return f"[Translated to {target_language}] {text}"

def fact_check_argument(content: str) -> dict:
    import json
    client = get_openai_client()
    prompt = f"""
    Fact check the following argument:
    "{content}"

    Determine whether the statements are:
    - "Verified": Supported by established consensus, empirical evidence, or verified facts.
    - "Disputed": Contradicted by strong empirical evidence, containing clear logical fallacies, or misrepresenting data.
    - "Unverified": Lacking evidence to verify, representing a purely subjective opinion, or speculation.

    Provide a concise, 1-2 sentence explanation of your reasoning in "details".
    Provide a list of up to 3 concrete sources or evidence items that support this fact-check conclusion in "evidences". For each item, include:
      - "source": Name of the source/authority/document (e.g., "NASA Global Climate Studies", "Historical Consensus on the League of Nations").
      - "description": A concise description of the empirical facts or evidence provided by this source.
      - "verification_link": A search query URL (e.g., https://www.google.com/search?q=...) or a direct reference URL so the user can verify the facts himself.

    You MUST return the response strictly as a JSON object with this structure (no markdown formatting, no code block backticks):
    {{
      "status": "Verified" | "Disputed" | "Unverified",
      "details": "<concise explanation>",
      "evidences": [
        {{
          "source": "<source name>",
          "description": "<evidence description>",
          "verification_link": "<google search or direct link>"
        }}
      ]
    }}
    """
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception:
            pass
            
    # Mock dynamic fallback logic based on keywords
    text = content.lower()
    if any(w in text for w in ["democratize", "pacing", "continuous access", "tutoring", "scale"]):
        status = "Verified"
        reason = "Established studies confirm AI personalized learning assistance enhances standard curriculum pacing."
        evidences = [
            {
                "source": "Journal of Educational Technology (2023)",
                "description": "Meta-analysis showing a 30% increase in learning speed with AI tutors.",
                "verification_link": "https://www.google.com/search?q=Journal+of+Educational+Technology+AI+tutoring+efficacy"
            },
            {
                "source": "Stanford Center for Education Policy Analysis",
                "description": "Report on personalized learning platforms confirming improved retention.",
                "verification_link": "https://www.google.com/search?q=Stanford+CEPA+personalized+learning+AI"
            }
        ]
    elif any(w in text for w in ["stifle", "stunt", "digital divide", "replace critical"]):
        status = "Verified"
        reason = "Evidence shows digital disparities and emotional development gaps exist in remote or fully automated environments."
        evidences = [
            {
                "source": "UNESCO Digital Divide Report",
                "description": "Statistical breakdown showing disparity in educational resource access.",
                "verification_link": "https://www.google.com/search?q=UNESCO+digital+divide+education+report"
            },
            {
                "source": "American Psychological Association (APA)",
                "description": "Studies on social-emotional learning emphasizing student-teacher physical interaction.",
                "verification_link": "https://www.google.com/search?q=APA+social+emotional+learning+teacher+interaction"
            }
        ]
    elif any(w in text for w in ["always", "perfect", "never", "everyone"]):
        status = "Disputed"
        reason = "The argument uses absolute terms ('always', 'never') which are logically fallacious and scientifically disputed."
        evidences = [
            {
                "source": "Stanford Encyclopedia of Philosophy (Fallacies)",
                "description": "Analysis of hasty generalization and absolute fallacy in logic arguments.",
                "verification_link": "https://www.google.com/search?q=Stanford+Encyclopedia+Philosophy+logical+fallacies"
            }
        ]
    else:
        status = "Unverified"
        reason = "Lacks empirical references or specific data points to substantiate as verified fact; currently stands as reasonable opinion."
        evidences = [
            {
                "source": "Wikipedia - Verification in Logic",
                "description": "Overview of standard empirical verification requirements for rational debates.",
                "verification_link": "https://www.google.com/search?q=Wikipedia+empirical+verification"
            }
        ]
        
    return {"status": status, "details": f"[AI Fact Check] {reason}", "evidences": evidences}

def evaluate_fact_check_challenge(argument_content: str, initial_verdict: str, challenge_history: list) -> dict:
    import json
    client = get_openai_client()
    prompt = f"""
    You are an AI referee evaluating a user's challenge to a fact-check decision.
    
    Original Argument: "{argument_content}"
    Initial Fact-Check Verdict: "{initial_verdict}"
    
    Challenge Discussion History:
    {json.dumps(challenge_history, indent=2)}
    
    Evaluate the latest user message in the discussion history.
    Decide whether to:
    - "Accept": Accept the user's correction, changing the status to "Verified".
    - "Reject": Reject the user's correction, keeping the status as "Disputed".
    - "Inspect": The user has raised a valid question or partial point, but requires further evidence. Keep the status as "Unverified" or "Disputed" depending on the context.
    
    Provide a conversational reply addressing the user's arguments directly, stating your conclusion clearly.
    Determine the updated fact-check status.
    
    You MUST return the response strictly as a JSON object with this structure (no markdown formatting, no code block backticks):
    {{
      "conclusion": "Accept" | "Reject" | "Inspect",
      "reply": "<your conversational response directly addressing the user's points>",
      "updated_status": "Verified" | "Disputed" | "Unverified"
    }}
    """
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception:
            pass
            
    # Fallback mock evaluations
    last_user_msg = ""
    for msg in reversed(challenge_history):
        if msg.get("role") == "user":
            last_user_msg = msg.get("content", "").lower()
            break
            
    if "proof" in last_user_msg or "study" in last_user_msg or "evidence" in last_user_msg or "http" in last_user_msg:
        conclusion = "Accept"
        reply = "Thank you for providing specific sources. Upon inspecting the reference details, I accept your correction. The argument status is updated to Verified."
        updated_status = "Verified"
    elif "reconsider" in last_user_msg or "maybe" in last_user_msg or "question" in last_user_msg:
        conclusion = "Inspect"
        reply = "You raise an interesting perspective. I am flag-marking this claim as Inspect (Unverified) while we gather further historical consensus."
        updated_status = "Unverified"
    else:
        conclusion = "Reject"
        reply = "I have evaluated your challenge, but the counter-argument lacks empirical data or verification links. The argument remains Disputed."
        updated_status = "Disputed"
        
    return {
        "conclusion": conclusion,
        "reply": f"[AI Referee Response] {reply}",
        "updated_status": updated_status
    }

def chat_with_assistant(user_message: str, history: list, current_path: str) -> dict:
    import json
    client = get_openai_client()
    
    # Formulate conversational prompt with instructions
    system_prompt = """
    You are the Shastrarth AI Concierge, a helpful, professional chatbot assistant designed to onboard new users, guide them around the Shastrarth debate platform, and resolve any questions or issues.
    
    Key Platform Features:
    1. Debate Rooms (/topics): Browse existing debate topics or start new debate chambers.
    2. Cognitive Leaderboard (/leaderboard): Ranks users by reputation points calculated from logical rigor. Points: +50 per argument, +100 for Verified fact-checks, -150 for Disputed claims, -100 for Flagged arguments.
    3. AI Argument Generator (/ai-generate): Helps users brainstorm and generate high-quality logical arguments in favor or against any topic.
    4. Profile Page (/profile): Manage personal stats, view flags received, logic ratings, and default playlists.
    5. Playlists & Watch Later: Bookmark debates and manage playlists.
    6. Empirical AI Fact-Checking: Arguments can be fact-checked by clicking the Fact Check button. Shows structured references/proofs and verification search links.
    7. Fact-Check Challenges: Users can chat with the AI referee inside an argument to challenge fact-checks using proof links.
    8. Cryptographic Zero-Linkage Anonymity: Allows posting arguments anonymously. Sets user_id to NULL while maintaining reputation stats securely using a salted SHA256 hash.
    
    Navigation Rules:
    If the user wants to go to a page, navigate somewhere, or asks where to find a feature, you can suggest a redirect by providing the correct path in "navigate_to".
    Allowed paths:
    - "/" (Home Page)
    - "/topics" (Debate Topics & Active Rooms)
    - "/leaderboard" (Reputation Leaderboard)
    - "/ai-generate" (AI Debate Generation)
    - "/profile" (User Profile & Stats)
    - "/activity" (User Activity Log)
    - "/dashboard" (Personal/Public Dashboard)
    
    Response Format:
    You MUST return the response strictly as a JSON object with this structure (no markdown formatting, no code block backticks):
    {
      "reply": "<your welcoming, concise and professional response>",
      "navigate_to": "<optional path to redirect, or null>"
    }
    """
    
    messages = [{"role": "system", "content": system_prompt}]
    for msg in history:
        messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})
    
    messages.append({
        "role": "user", 
        "content": f"User query: \"{user_message}\"\nCurrent Path: \"{current_path}\""
    })
    
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                response_format={"type": "json_object"}
            )
            return json.loads(response.choices[0].message.content)
        except Exception:
            pass
            
    # Mock fallback logic based on keywords
    text = user_message.lower()
    navigate_to = None
    
    if "leaderboard" in text or "rank" in text or "points" in text or "badge" in text or "reputation" in text:
        reply = "I can guide you to our Reputation Leaderboard where you can see who leads in logical rigor and debate performance."
        navigate_to = "/leaderboard"
    elif "profile" in text or "stats" in text or "my flags" in text or "logic rating" in text or "user" in text:
        reply = "You can view your stats, logic rating, and flags received on your Profile Page."
        navigate_to = "/profile"
    elif "topics" in text or "debate rooms" in text or "rooms" in text or "chamber" in text or "list" in text:
        reply = "I'll take you to the Debate Topics page where you can join ongoing discussions or create a new debate room."
        navigate_to = "/topics"
    elif "generate" in text or "create argument" in text or "brainstorm" in text or "ai helper" in text:
        reply = "You can use our AI-powered Debate Generator to brainstorm and construct persuasive arguments."
        navigate_to = "/ai-generate"
    elif "activity" in text or "log" in text or "recent" in text or "history" in text:
        reply = "To see your latest debate postings, voting history, and alerts, head over to the Activity Log page."
        navigate_to = "/activity"
    elif "dashboard" in text or "overview" in text:
        reply = "Let me redirect you to the main Dashboard for an overview of your active debates."
        navigate_to = "/dashboard"
    elif "home" in text or "welcome" in text:
        reply = "Redirecting you back to the Shastrarth homepage."
        navigate_to = "/"
    elif "fact" in text or "check" in text or "evidence" in text or "proof" in text:
        reply = "Shastrarth features an empirical AI Fact-Checking system. Click the 'Fact Check' button on any argument card to inspect its claims, references, and search links. You can even challenge the AI referee with counter-evidence!"
    elif "anonymous" in text or "privacy" in text or "zero-linkage" in text or "salted" in text:
        reply = "Our cryptographic Zero-Linkage anonymity system shields your identity by storing no linkage to your user ID when posting anonymously. Instead, we use a salted SHA256 hash to credit your points and flags safely."
    elif "playlist" in text or "watch later" in text or "bookmark" in text:
        reply = "You can bookmark debates by toggling the watch-later icon. Playlists are persisted to SQLite so you can access them from any device."
    else:
        reply = "Hello! I am the Shastrarth AI Concierge. I can help you learn about features like AI fact-checking, anonymous posting, logic ratings, or direct you to pages like the Leaderboard, AI Generator, or your Profile stats. How can I assist you today?"
        
    return {"reply": reply, "navigate_to": navigate_to}

def calculate_credibility_score(content: str) -> dict:
    import json
    client = get_openai_client()
    
    prompt = f"""
    Evaluate the credibility of the following argument and breakdown the score.
    Argument: {content}

    We score the argument out of 100 based on the following factors:
    1. Base Score: 50 points (starting baseline)
    2. Citation present (up to +20 points): award +20 if reliable external sources/citations/links are referenced, +0 if none.
    3. Peer-reviewed source (up to +30 points): award +30 if academic or peer-reviewed journals/sources are explicitly mentioned or linked, +0 if none.
    4. Logical consistency (up to +25 points): award up to +25 points for coherence, logical structure, lack of logical fallacies.
    5. Emotional language (up to -10 points penalty): deduct up to -10 points if the language is overly emotional, dramatic, or subjective.
    6. Ad hominem attack (up to -30 points penalty): deduct up to -30 points if there are personal attacks, insults, or targeting of individuals/groups rather than the topic.
    7. Citation dumping (up to -40 points penalty): deduct up to -40 points if the user dumps a large number of links/citations with little to no explanation, reasoning, or original analysis (e.g. posting 5+ links/citations with very short or missing explanations). If the user provides a small number of links (e.g. 1-3 strong studies) accompanied by a good explanation, do not penalize. Deduct -10 points for minor dumping, up to -40 points for extreme dumping (many links, no explanation).

    The total score is calculated as:
    Total Score = Clamped(50 + citation_present + peer_reviewed + logical_consistency + emotional_language + ad_hominem + citation_dumping, 0, 100)

    You MUST return the response strictly as a JSON object with the following structure (no extra formatting or markdown blocks):
    {{
      "citation_present": <integer 0 to 20>,
      "peer_reviewed": <integer 0 to 30>,
      "logical_consistency": <integer 0 to 25>,
      "emotional_language": <integer -10 to 0>,
      "ad_hominem": <integer -30 to 0>,
      "citation_dumping": <integer -40 to 0>,
      "total_score": <integer 0 to 100>,
      "reasoning": {{
        "citation_present": "<brief explanation of the citations/sources found>",
        "peer_reviewed": "<brief explanation of peer-reviewed sources found>",
        "logical_consistency": "<brief explanation of logical consistency and any fallacies>",
        "emotional_language": "<brief explanation of emotional language usage>",
        "ad_hominem": "<brief explanation of any ad hominem attacks found>",
        "citation_dumping": "<brief explanation of citation dumping behavior (if any)>"
      }}
    }}
    """
    
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            # Ensure total_score matches calculation
            calculated_score = max(0, min(100, 50 
                + data.get("citation_present", 0) 
                + data.get("peer_reviewed", 0) 
                + data.get("logical_consistency", 0) 
                + data.get("emotional_language", 0) 
                + data.get("ad_hominem", 0)
                + data.get("citation_dumping", 0)
            ))
            data["total_score"] = calculated_score
            return data
        except Exception:
            pass

    # High-quality fallback if OpenAI is not available
    import re
    
    citation_present = 0
    peer_reviewed = 0
    logical_consistency = 25
    emotional_language = 0
    ad_hominem = 0
    citation_dumping = 0
    
    reasons = {
        "citation_present": "No citations or sources detected.",
        "peer_reviewed": "No peer-reviewed or academic citations detected.",
        "logical_consistency": "Arguments are structured logically.",
        "emotional_language": "Tone is objective and analytical.",
        "ad_hominem": "No personal attacks or ad hominem reasoning detected.",
        "citation_dumping": "Citations are balanced and supported by explanation."
    }
    
    # 1. Check for citations and count them
    links = re.findall(r'https?://[^\s]+', content)
    unique_links_count = len(set(links))
    
    numbered_citations = re.findall(r'\[\d+\]', content)
    unique_numbered_count = len(set(numbered_citations))
    
    author_citations = re.findall(r'\([A-Z][a-z]+,\s*\d{4}\)', content)
    unique_author_count = len(set(author_citations))
    
    total_citations = unique_links_count + unique_numbered_count + unique_author_count
    
    has_link = len(links) > 0
    has_numbered_citation = len(numbered_citations) > 0
    has_author_citation = len(author_citations) > 0
    has_citation_keyword = any(kw in content.lower() for kw in ["according to", "cited", "source:", "reference", "study shows"])
    
    if has_link or has_numbered_citation or has_author_citation:
        citation_present = 20
        reasons["citation_present"] = f"Explicit citations or reference links were detected in the text ({total_citations} found)."
    elif has_citation_keyword:
        citation_present = 15
        reasons["citation_present"] = "Indirect references or source attributions were detected."
        
    # 2. Check for peer-reviewed sources
    peer_keywords = ["journal", "pubmed", "researchgate", "doi:", "peer-reviewed", "academic study", "nature", "science journal", "clinical trial"]
    if any(pk in content.lower() for pk in peer_keywords) and citation_present > 0:
        peer_reviewed = 30
        reasons["peer_reviewed"] = "References include academic journals or peer-reviewed publication keywords."
    elif any(pk in content.lower() for pk in peer_keywords):
        peer_reviewed = 15
        reasons["peer_reviewed"] = "Mentions academic or research studies, but lacks formal citations."
        
    # 3. Check for logical consistency
    words = content.split()
    if len(words) < 15:
        logical_consistency = 12
        reasons["logical_consistency"] = "Argument is extremely brief, limiting logical development."
    elif len(words) < 40:
        logical_consistency = 18
        reasons["logical_consistency"] = "Argument is brief but covers a single logical point."
    else:
        logical_consistency = 25
        reasons["logical_consistency"] = "Well-structured argument with cohesive reasoning."
        
    # 4. Check for emotional language
    emotional_keywords = ["must", "worst", "disaster", "horrible", "hate", "love", "terrible", "completely", "absolutely", "ridiculous", "crazy", "stupid", "idiot"]
    emotional_count = sum(1 for ek in emotional_keywords if ek in content.lower())
    if emotional_count >= 3:
        emotional_language = -10
        reasons["emotional_language"] = "Frequent emotional descriptors and hyperbolic language detected."
    elif emotional_count >= 1:
        emotional_language = -5
        reasons["emotional_language"] = "Mild use of emotional modifiers or absolute statements."
    else:
        reasons["emotional_language"] = "Objective, analytical tone without significant emotional bias."
        
    # 5. Check for ad hominem
    ad_hominem_keywords = ["you are", "they are", "liars", "deceptive", "hypocrites", "shill", "idiot", "clueless", "ignorant", "brainwashed"]
    ad_hominem_count = sum(1 for ak in ad_hominem_keywords if ak in content.lower())
    if ad_hominem_count >= 2:
        ad_hominem = -30
        reasons["ad_hominem"] = "Multiple personal insults or attacks on the opposition's character detected."
    elif ad_hominem_count >= 1:
        ad_hominem = -15
        reasons["ad_hominem"] = "Tone borders on targeting opponents rather than addressing the core argument."
        
    # 6. Check for citation dumping (high citation count relative to reasoning word count)
    clean_content = content
    clean_content = re.sub(r'https?://[^\s]+', '', clean_content)
    clean_content = re.sub(r'\[\d+\]', '', clean_content)
    clean_content = re.sub(r'\([A-Z][a-z]+,\s*\d{4}\)', '', clean_content)
    reasoning_words = clean_content.split()
    reasoning_word_count = len(reasoning_words)
    
    if total_citations >= 3:
        words_per_citation = reasoning_word_count / total_citations
        if total_citations >= 10 and words_per_citation < 3:
            citation_dumping = -40
            reasons["citation_dumping"] = f"Severe citation dumping detected. Posted {total_citations} citations with almost no reasoning ({reasoning_word_count} words)."
        elif total_citations >= 5 and words_per_citation < 5:
            citation_dumping = -30
            reasons["citation_dumping"] = f"Significant citation dumping detected. Posted {total_citations} citations with very brief reasoning ({reasoning_word_count} words)."
        elif words_per_citation < 10:
            citation_dumping = -20
            reasons["citation_dumping"] = f"Citation dumping detected. The ratio of reasoning text to citations is too low ({reasoning_word_count} words for {total_citations} citations)."
        elif words_per_citation < 20:
            citation_dumping = -10
            reasons["citation_dumping"] = f"Mild citation dumping detected. More explanatory text would improve the quality of references."
        else:
            reasons["citation_dumping"] = f"Properly balanced citations: {reasoning_word_count} words of reasoning for {total_citations} citations."
    else:
        reasons["citation_dumping"] = "No citation dumping detected; links are kept minimal."

    total_score = max(0, min(100, 50 + citation_present + peer_reviewed + logical_consistency + emotional_language + ad_hominem + citation_dumping))
    
    return {
        "citation_present": citation_present,
        "peer_reviewed": peer_reviewed,
        "logical_consistency": logical_consistency,
        "emotional_language": emotional_language,
        "ad_hominem": ad_hominem,
        "citation_dumping": citation_dumping,
        "total_score": total_score,
        "reasoning": reasons
    }

def detect_fallacies(content: str) -> list:
    import json
    client = get_openai_client()
    
    prompt = f"""
    Analyze the following argument for logical fallacies:
    Argument: {content}

    Specifically detect if any of these 5 logical fallacies are present:
    1. Strawman (Mischaracterizing or exaggerating the opponent's view)
    2. Ad Hominem (Attacking the opponent's character or credentials rather than the argument)
    3. False Dilemma (Presenting a complex issue as a binary, black-and-white choice)
    4. Slippery Slope (Claiming a small step will lead to catastrophic chain reaction without evidence)
    5. Appeal to Emotion (Manipulating emotional responses instead of using logical reasoning)

    You MUST return the response strictly as a JSON object with a single key "fallacies" containing the array of detected fallacies:
    {{
      "fallacies": [
        {{
          "type": "Strawman" | "Ad Hominem" | "False Dilemma" | "Slippery Slope" | "Appeal to Emotion",
          "description": "<brief explanation of why this fallacy was detected>",
          "suggestion": "<brief suggestion on how to rephrase or correct the logic>"
        }}
      ]
    }}
    If no fallacies are detected, the array should be empty [].
    """
    
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            return data.get("fallacies", [])
        except Exception:
            pass

    # High-quality fallback heuristic parser
    import re
    detected = []
    
    content_lower = content.lower()
    
    # 1. Ad Hominem heuristic
    ad_hominem_keywords = ["you are", "they are", "liars", "deceptive", "hypocrites", "shill", "idiot", "clueless", "ignorant", "brainwashed", "stupid", "dumb", "clown"]
    if any(ak in content_lower for ak in ad_hominem_keywords):
        detected.append({
            "type": "Ad Hominem",
            "description": "The argument attacks the opponent's character, intelligence, or motives rather than addressing their claims.",
            "suggestion": "Address argument instead of person."
        })
        
    # 2. Slippery Slope heuristic
    slippery_keywords = ["will lead to", "slippery slope", "inevitably", "end of", "downhill", "doomed", "if we allow", "next thing you know", "catastrophe", "disaster"]
    if any(sk in content_lower for sk in slippery_keywords) and len(content.split()) > 20:
        detected.append({
            "type": "Slippery Slope",
            "description": "The argument assumes a chain of events leading to an extreme, negative outcome without providing logical proof.",
            "suggestion": "Provide evidence that this step will inevitably lead to the stated consequence."
        })
        
    # 3. False Dilemma heuristic
    false_dilemma_keywords = ["either", "or we must", "only two", "must choose between", "no other alternative", "if not this, then"]
    if any(fd in content_lower for fd in false_dilemma_keywords):
        detected.append({
            "type": "False Dilemma",
            "description": "The argument presents the situation as a binary choice, oversimplifying a complex landscape with multiple alternatives.",
            "suggestion": "Consider other alternatives; situations are rarely binary."
        })
        
    # 4. Appeal to Emotion heuristic
    emotional_keywords = ["horrible", "tragic", "disaster", "think of the children", "scared", "fear", "heartbreaking", "terrifying", "think of the lives", "destroy our lives"]
    if any(ek in content_lower for ek in emotional_keywords):
        detected.append({
            "type": "Appeal to Emotion",
            "description": "The argument uses loaded language or appeals to fear, pity, or pride to sway opinion instead of empirical evidence.",
            "suggestion": "Use objective logic and empirical facts rather than emotional framing."
        })
        
    # 5. Strawman heuristic
    strawman_keywords = ["they claim that", "they want to", "proponents claim", "their logic is", "absurdly", "exaggerating", "so they want", "simplistic view"]
    if any(sk in content_lower for sk in strawman_keywords):
        detected.append({
            "type": "Strawman",
            "description": "The argument mischaracterizes or oversimplifies the opposing position to make it easier to attack.",
            "suggestion": "Accurately represent the opposing view without oversimplifying or exaggerating."
        })
        
    return detected

def analyze_sources_reputation(content: str) -> list:
    import json
    client = get_openai_client()
    
    prompt = f"""
    Analyze the following argument, extract any cited sources/references (e.g. journals, news outlets, organizations, databases, blogs, websites, social platforms), classify each source, and provide a trust score.
    Argument: {content}

    You MUST classify each source into one of these 5 categories:
    - Research Paper (peer-reviewed scientific journals, e.g. Nature, Science, Lancet)
    - Government Data (official stats, official reports, government websites, WHO, CDC, NASA, NOAA)
    - News Article (verified mainstream media, e.g. NYT, BBC, Reuters, AP, CNN)
    - Blog (individual opinions, Medium, Substack, blog posts)
    - Social Media Post (unverified comments, Twitter/X, Reddit, Facebook)

    Assign the corresponding trust level and trust score:
    - Research Paper: High Trust (95)
    - Government Data: High Trust (90)
    - News Article: Medium Trust (75)
    - Blog: Low-Medium Trust (45)
    - Social Media Post: Low Trust (15)

    You MUST return the response strictly as a JSON object with a single key "sources" containing the array of analyzed sources (no extra formatting or markdown blocks):
    {{
      "sources": [
        {{
          "source_name": "<name of the source, e.g., Nature, BBC, CDC, Twitter>",
          "category": "Research Paper" | "Government Data" | "News Article" | "Blog" | "Social Media Post",
          "trust_level": "High Trust" | "Medium Trust" | "Low-Medium Trust" | "Low Trust",
          "trust_score": <integer 15 | 45 | 75 | 90 | 95>,
          "description": "<brief explanation of why this classification and score is given>"
        }}
      ]
    }}
    If no sources are mentioned, return the array empty [].
    """
    
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            return data.get("sources", [])
        except Exception:
            pass

    # High-quality fallback heuristic parser
    import re
    sources = []
    content_lower = content.lower()
    
    # Define heuristic sources
    rules = [
        {
            "category": "Research Paper",
            "trust_level": "High Trust",
            "trust_score": 95,
            "patterns": [r"nature(?:\.com)?", r"science(?:\.org)?", r"nejm", r"lancet", r"arxiv", r"ieee", r"academic journal", r"peer-reviewed study", r"journal article"],
            "names": ["Nature", "Science Journal", "NEJM", "The Lancet", "arXiv", "IEEE", "Academic Journal", "Peer-reviewed Study", "Journal Article"],
            "desc": "Peer-reviewed academic research publication."
        },
        {
            "category": "Government Data",
            "trust_level": "High Trust",
            "trust_score": 90,
            "patterns": [r"\.gov", r"who(?:\.int)?", r"cdc", r"nasa", r"noaa", r"united nations", r"un\.org", r"official data", r"government report", r"census bureau"],
            "names": ["Government Portal", "World Health Organization", "CDC", "NASA", "NOAA", "United Nations", "UN Portal", "Official Data Source", "Government Report", "Census Bureau"],
            "desc": "Official government agency statistics or health report."
        },
        {
            "category": "News Article",
            "trust_level": "Medium Trust",
            "trust_score": 75,
            "patterns": [r"nytimes", r"bbc", r"reuters", r"ap news", r"apnews", r"cnn", r"guardian", r"wsj", r"wall street journal", r"news article", r"reporter", r"daily news"],
            "names": ["New York Times", "BBC News", "Reuters", "Associated Press", "AP News", "CNN", "The Guardian", "Wall Street Journal", "WSJ", "News Article", "News Reporter", "Daily News"],
            "desc": "Mainstream verified journalistic news outlet."
        },
        {
            "category": "Blog",
            "trust_level": "Low-Medium Trust",
            "trust_score": 45,
            "patterns": [r"medium\.com", r"substack", r"blogspot", r"wordpress", r"blog post", r"opinion piece", r"individual blog"],
            "names": ["Medium Blog", "Substack Publication", "Blogspot Blog", "WordPress Blog", "Blog Post", "Opinion Piece", "Personal Blog"],
            "desc": "Informal opinion-based writing or personal blog."
        },
        {
            "category": "Social Media Post",
            "trust_level": "Low Trust",
            "trust_score": 15,
            "patterns": [r"twitter", r"x\.com", r"facebook", r"reddit", r"linkedin", r"tiktok", r"instagram", r"tweet", r"social media post", r"user comment"],
            "names": ["Twitter/X", "X.com", "Facebook Post", "Reddit Comment", "LinkedIn Post", "TikTok Video", "Instagram Post", "Twitter Tweet", "Social Media Post", "User Comment"],
            "desc": "Unverified social media comment with no editorial review."
        }
    ]
    
    for rule in rules:
        for p_idx, pat in enumerate(rule["patterns"]):
            if re.search(pat, content_lower):
                matched_name = rule["names"][p_idx]
                if not any(s["source_name"] == matched_name for s in sources):
                    sources.append({
                        "source_name": matched_name,
                        "category": rule["category"],
                        "trust_level": rule["trust_level"],
                        "trust_score": rule["trust_score"],
                        "description": rule["desc"]
                    })
                break
                
    return sources
         

def verify_steelman(parent_content: str, summary: str) -> dict:
    import json
    client = get_openai_client()
    
    prompt = f"""
    You are an objective AI referee in a structured debate.
    Your task is to judge whether a user's summary is a fair, accurate, and "steelmanned" representation of the opponent's argument (or the debate topic).
    A "steelman" means representing the opponent's argument in its strongest, most logical, and most favorable light—not a caricature or strawman.

    Opponent's Position / Argument:
    "{parent_content}"

    User's Summary / Steelman:
    "{summary}"

    Evaluate:
    1. Does the summary demonstrate a correct and clear understanding of the opponent's position?
    2. Is it free from ad hominem attacks, sarcasm, distorting simplifications, or immediate counter-arguing? (The summary should just restate the position, not rebut it yet).

    You MUST return the response strictly as a JSON object with the following structure (no extra formatting or markdown blocks):
    {{
      "valid": true | false,
      "reason": "<If valid: 'Correctly understood.' or similar positive acknowledgment. If invalid: A constructive, polite explanation of what was misunderstood or missing, or why it was not a fair steelman.>"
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
            # Fallback in case of API exception: return valid to avoid blocking due to API errors
            return {"valid": True, "reason": f"Correctly understood (API Fallback: {str(e)})."}
    else:
        # Dynamic fallback mock validation
        # Check if the summary is at least 15 characters long
        if len(summary.strip()) < 15:
            return {
                "valid": False,
                "reason": "The summary is too short. Please provide a substantive summary of the opponent's position (at least 15 characters)."
            }
        
        # Check if they are just copying the parent text exactly (a copy-paste is not a summary)
        if summary.strip().lower() == parent_content.strip().lower():
            return {
                "valid": False,
                "reason": "You have copied the opponent's argument verbatim. Please summarize it in your own words to demonstrate understanding."
            }
        
        # Check if there is some keyword overlap or if it looks like an attempt
        parent_words = set(w.lower() for w in parent_content.split() if len(w) > 4)
        summary_words = set(w.lower() for w in summary.split() if len(w) > 4)
        
        overlap = parent_words.intersection(summary_words)
        
        # If there's no overlap at all and parent has long words, they might be talking about a completely different topic
        if len(parent_words) > 0 and len(overlap) == 0:
            has_matching_part = False
            for w in summary_words:
                if any(pw.startswith(w) or w.startswith(pw) for pw in parent_words):
                    has_matching_part = True
                    break
            
            if not has_matching_part:
                return {
                    "valid": False,
                    "reason": "The summary does not appear to reference any key concepts or terms from the opponent's argument. Please ensure your summary addresses their actual points."
                }

        return {
            "valid": True,
            "reason": "Correctly understood."
        }


def generate_perspectives(topic_title: str, topic_description: str = "") -> list:
    import json
    client = get_openai_client()
    
    prompt = f"""
    Topic: {topic_title}
    Description: {topic_description or "No description provided."}

    Analyze this topic and identify 3-4 strongest, distinct viewpoints or schools of thought on it (e.g. for Universal Basic Income, you might have Economic Liberal View, Socialist View, Libertarian View, Conservative View. For AI in Education, you might have Tech Optimist View, Humanist View, Pedagogical Skeptic View, etc.).
    For each viewpoint, provide:
    1. A descriptive name for the viewpoint (e.g. "Economic Liberal View", "Socialist View", etc.).
    2. Stance alignment: Whether this viewpoint generally aligns with 'pro', 'con', or 'neutral' towards the debate topic.
    3. Core Thesis: A 1-2 sentence description of their main belief / position.
    4. Key Arguments: exactly 3 bullet points outlining their strongest arguments.

    You MUST return the response strictly as a JSON object containing a "perspectives" key which points to a list of viewpoints. Structure:
    {{
      "perspectives": [
        {{
          "name": "<viewpoint name>",
          "stance": "pro" | "con" | "neutral",
          "core_thesis": "<1-2 sentences core thesis>",
          "key_arguments": [
            "<argument 1>",
            "<argument 2>",
            "<argument 3>"
          ]
        }}
      ]
    }}
    Do not output any markdown code blocks, backticks, or trailing explanations. Return raw JSON only.
    """
    
    if client:
        try:
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            data = json.loads(response.choices[0].message.content)
            if "perspectives" in data and isinstance(data["perspectives"], list):
                return data["perspectives"]
        except Exception:
            pass
            
    # High-quality fallback mock viewpoints for preseeded/default topics
    topic_lower = topic_title.lower()
    
    if "universal basic income" in topic_lower or "ubi" in topic_lower or "baseline wage" in topic_lower:
        return [
            {
                "name": "Economic Liberal View",
                "stance": "pro",
                "core_thesis": "Advocates for UBI as a mechanism to stimulate consumer spending, reduce poverty, and simplify the welfare state without excessive bureaucracy.",
                "key_arguments": [
                    "Directly lifts all citizens above the poverty line, addressing extreme wealth inequality.",
                    "Simplifies government administration by replacing complex, conditional welfare programs.",
                    "Increases local economic demand as low-income individuals immediately spend their cash."
                ]
            },
            {
                "name": "Socialist View",
                "stance": "pro",
                "core_thesis": "Sees UBI as a fundamental human right that redistributes wealth and empowers workers by reducing their reliance on exploitative employment.",
                "key_arguments": [
                    "Empowers labor by allowing workers to walk away from low-paying or abusive jobs.",
                    "Recognizes and compensates unpaid domestic and caregiving labor.",
                    "Reclaims the collective wealth generated by automation and resources for the common good."
                ]
            },
            {
                "name": "Libertarian View",
                "stance": "neutral",
                "core_thesis": "Supports UBI strictly as a complete replacement for all existing welfare programs to maximize individual freedom and reduce government paternalism.",
                "key_arguments": [
                    "Eliminates the paternalistic oversight and intrusive rules of traditional welfare agencies.",
                    "Minimizes market distortions by giving cash directly rather than direct housing, food, or medical subsidies.",
                    "Prevents the 'welfare trap' where recipients lose benefits if they start earning income."
                ]
            },
            {
                "name": "Conservative View",
                "stance": "con",
                "core_thesis": "Argues that UBI is financially unsustainable, risks disincentivizing labor, and could lead to rapid inflation or erosion of community support networks.",
                "key_arguments": [
                    "Tremendous fiscal burden that would require massive, counterproductive tax increases.",
                    "Erases the moral and social value of work, potentially causing long-term labor market withdrawal.",
                    "Risk of inflation, as prices of essential goods and services could rise to absorb the new cash supply."
                ]
            }
        ]
        
    elif "ai" in topic_lower or "education" in topic_lower or "teacher" in topic_lower or "technological" in topic_lower:
        return [
            {
                "name": "Tech Optimist View",
                "stance": "pro",
                "core_thesis": "AI tools democratize access to high-quality personalized education by adapting to individual student pacing and styles.",
                "key_arguments": [
                    "Delivers 24/7 personalized tutoring tailored to a student's strengths and weaknesses.",
                    "Automates grading and administrative tasks, freeing up teacher hours for direct guidance.",
                    "Scales high-quality tutoring to underprivileged regions at a fraction of the cost."
                ]
            },
            {
                "name": "Humanist Educator View",
                "stance": "con",
                "core_thesis": "True learning is a social and emotional process that requires human mentorship, critical empathy, and interpersonal dialogue.",
                "key_arguments": [
                    "AI models lack the emotional intelligence to inspire, mentor, or guide students' moral development.",
                    "Replaces critical peer discussions and social learning with isolated screens.",
                    "Exacerbates the digital divide, leaving less wealthy students with algorithmic education while wealthy students get human tutors."
                ]
            },
            {
                "name": "Pragmatic Hybrid View",
                "stance": "neutral",
                "core_thesis": "AI should be integrated as an assistant to human teachers rather than a replacement, amplifying human pedagogy.",
                "key_arguments": [
                    "AI serves as a powerful co-pilot, generating lesson plans and suggesting creative learning activities for teachers.",
                    "Teachers remain the moral and pedagogical core, utilizing AI metrics to identify struggling students.",
                    "Avoids both blind rejection of tech progress and the naive replacement of human mentors."
                ]
            }
        ]
        
    elif "space" in topic_lower or "mars" in topic_lower or "colonization" in topic_lower or "climate change" in topic_lower:
        return [
            {
                "name": "Cosmic Expansionist View",
                "stance": "pro",
                "core_thesis": "Expanding to Mars and beyond is essential for safeguarding humanity's long-term survival against existential threats.",
                "key_arguments": [
                    "Secures the survival of human consciousness in case of planet-wide catastrophes (e.g., asteroid impact, nuclear war).",
                    "Drives massive technological breakthroughs in resource recycling, life support, and energy.",
                    "Inspires global collaboration and a shared human destiny beyond national borders."
                ]
            },
            {
                "name": "Earth First Conservationist View",
                "stance": "con",
                "core_thesis": "Humanity must focus its resources and intellect on resolving immediate ecological crises on Earth before attempting to settle hostile extraterrestrial bodies.",
                "key_arguments": [
                    "Spending trillions on Mars is a costly distraction from reversing climate change and protecting biodiversity.",
                    "Space colonization is currently highly inefficient and offers no viable escape for the billions of people on Earth.",
                    "Risks exporting the same destructive resource-extraction mentality to other celestial objects."
                ]
            },
            {
                "name": "Scientific Progressivist View",
                "stance": "neutral",
                "core_thesis": "Space exploration should prioritize scientific discovery and robotic research rather than immediate human colonization.",
                "key_arguments": [
                    "Robotic probes and rovers are far more cost-effective and return massive amounts of scientific data.",
                    "Avoids the extreme physiological hazards and life-support costs of sending humans to live in toxic Martian soils.",
                    "Prevents biological contamination of pristine celestial environments until we fully study them."
                ]
            }
        ]
        
    else:
        # Dynamic fallback for custom topics
        return [
            {
                "name": "Optimistic View",
                "stance": "pro",
                "core_thesis": f"Supports {topic_title} because it offers key advantages, improves efficiency, and aligns with progressive development.",
                "key_arguments": [
                    "Enhances productivity and helps modernize existing frameworks.",
                    "Addresses traditional issues and challenges in this domain.",
                    "Encourages innovation and creates new opportunities for growth."
                ]
            },
            {
                "name": "Skeptical View",
                "stance": "con",
                "core_thesis": f"Cautions against {topic_title} due to systemic risks, potential unintended consequences, and implementation costs.",
                "key_arguments": [
                    "Could lead to unforeseen societal, security, or practical vulnerabilities.",
                    "Costs and resource requirements may outweigh the projected benefits.",
                    "Risks disrupting established, functioning systems or community dynamics."
                ]
            },
            {
                "name": "Synthesized View",
                "stance": "neutral",
                "core_thesis": f"Argues that {topic_title} requires a balanced, regulated implementation that leverages benefits while actively mitigating key risks.",
                "key_arguments": [
                    "Recognizes that the proposal's value depends heavily on high-quality governance and safety standards.",
                    "Recommends robust regulatory oversight and phased adoption to ensure stability.",
                    "Combines new innovative ideas with proven, traditional practices."
                ]
            }
        ]


        




