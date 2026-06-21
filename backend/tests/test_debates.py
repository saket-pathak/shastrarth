from fastapi.testclient import TestClient
from app.main import app
from jose import jwt
import os

client = TestClient(app)

SECRET_KEY = os.getenv("SECRET_KEY", "shastrarth_secret_key")
ALGORITHM = "HS256"

def create_test_token():
    payload = {
        "user_id": 1,
        "email": "test@shastrarth.com"
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token

def test_get_debates_without_token():
    response = client.get("/debates")
    assert response.status_code == 401

def test_get_debates_invalid_token():
    headers = {"Authorization": "Bearer invalidtoken"}
    response = client.get("/debates", headers=headers)
    assert response.status_code == 401

def test_get_debates_with_token():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/debates", headers=headers)
    assert response.status_code in [200, 404]

def test_create_debate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    data = {
        "title": "AI vs Humans",
        "description": "Who will dominate the future?"
    }
    response = client.post("/debates", json=data, headers=headers)
    assert response.status_code in [200, 201, 422]

def test_get_single_debate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    # Create a debate first so it exists for ID 1
    create_data = {
        "title": "Existing Debate",
        "description": "Test"
    }
    client.post("/debates", json=create_data, headers=headers)
    
    response = client.get("/debates/1", headers=headers)
    assert response.status_code in [200, 404]

def test_invalid_debate_id():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/debates/9999", headers=headers)
    assert response.status_code in [404, 200]

def test_create_debate_invalid_data():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post("/debates", json={}, headers=headers)
    assert response.status_code == 422

def test_get_and_post_arguments():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create a debate first
    debate_res = client.post("/debates", json={"title": "Debate Arguments Test", "description": "Desc"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # Post an argument
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "This is a test argument", "stance": "pro"}, headers=headers)
    assert arg_res.status_code in [200, 201]
    arg_data = arg_res.json()
    assert arg_data["content"] == "This is a test argument"
    assert arg_data["stance"] == "pro"
    
    # Get arguments
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    assert len(args_list) > 0
    assert args_list[0]["content"] == "This is a test argument"

def test_flag_argument():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create debate and post argument
    debate_res = client.post("/debates", json={"title": "Flag Test", "description": "This is a detailed description of the debate topic."}, headers=headers)
    debate_id = debate_res.json()["id"]
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Flag me please", "stance": "con", "steelman_summary": "This is a summary of the detailed description."}, headers=headers)
    arg_id = arg_res.json()["id"]
    
    # Flag the argument
    flag_res = client.post("/moderator/flag", json={"argument_id": arg_id, "reason": "spam"}, headers=headers)
    assert flag_res.status_code == 200
    
    # Check that it's flagged when fetching arguments
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    args = get_res.json()
    flagged_arg = next(a for a in args if a["id"] == arg_id)
    assert flagged_arg["is_flagged"] is True
    assert flagged_arg["flag_reason"] == "spam"

def test_translate_text():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    res = client.post("/translate", json={"text": "Hello world", "target_language": "Spanish"}, headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "translated" in data
    assert data["language"] == "Spanish"

def test_user_stats():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/users/me/stats", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "debates_won" in data
    assert "flags_received" in data

def test_playlists_crud():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Fetch playlists (default Watch Later should be auto-created)
    res = client.get("/playlists", headers=headers)
    assert res.status_code == 200
    playlists = res.json()
    assert any(p["id"] == "watch-later" for p in playlists)
    
    # 2. Create playlist
    create_res = client.post("/playlists", json={"id": "favorites", "name": "Favorites"}, headers=headers)
    assert create_res.status_code == 200
    assert create_res.json()["name"] == "Favorites"
    
    # 3. Toggle item in playlist
    toggle_res = client.post("/playlists/favorites/toggle", json={"debate_id": 1}, headers=headers)
    assert toggle_res.status_code == 200
    assert 1 in toggle_res.json()["debateIds"]
    
    # 4. Delete playlist
    del_res = client.delete("/playlists/favorites", headers=headers)
    assert del_res.status_code == 200

def test_ai_fact_check():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Create argument
    debate_res = client.post("/debates", json={"title": "Fact Check AI", "description": "Desc"}, headers=headers)
    debate_id = debate_res.json()["id"]
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "AI personalized tutoring helps pacing.", "stance": "pro"}, headers=headers)
    arg_id = arg_res.json()["id"]
    
    # Run fact check
    fc_res = client.post("/moderator/fact-check", json={"argument_id": arg_id}, headers=headers)
    assert fc_res.status_code == 200
    data = fc_res.json()
    assert data["is_fact_checked"] is True
    assert data["fact_check_status"] in ["Verified", "Disputed", "Unverified"]
    
    # Verify evidences exist and are structured JSON
    assert "fact_check_evidences" in data
    assert data["fact_check_evidences"] is not None
    import json
    evidences_list = json.loads(data["fact_check_evidences"])
    assert isinstance(evidences_list, list)
    assert len(evidences_list) > 0
    assert "source" in evidences_list[0]
    assert "description" in evidences_list[0]
    assert "verification_link" in evidences_list[0]

def test_dynamic_leaderboard():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/leaderboard", headers=headers)
    assert res.status_code == 200
    leaders = res.json()
    assert len(leaders) > 0
    assert all("points" in l for l in leaders)

def test_websocket_cleanup():
    from app.services.socket_service import ConnectionManager
    from unittest.mock import AsyncMock, MagicMock
    import asyncio

    mock_manager = ConnectionManager()

    # Create mock websockets
    ws1 = MagicMock()
    ws1.accept = AsyncMock()
    ws1.send_json = AsyncMock()

    ws2 = MagicMock()
    ws2.accept = AsyncMock()
    ws2.send_json = AsyncMock()

    # Connect them
    asyncio.run(mock_manager.connect(100, ws1))
    asyncio.run(mock_manager.connect(100, ws2))

    assert len(mock_manager.active_connections[100]) == 2

    # Mock ws1 to fail on send_json
    ws1.send_json.side_effect = Exception("Connection closed")

    # Broadcast message
    asyncio.run(mock_manager.broadcast_to_debate(100, {"msg": "hello"}))

    # ws1 should be removed, ws2 should remain
    assert ws1 not in mock_manager.active_connections.get(100, [])
    assert ws2 in mock_manager.active_connections.get(100, [])
    assert len(mock_manager.active_connections[100]) == 1

    # Now mock ws2 to fail
    ws2.send_json.side_effect = Exception("Connection closed")
    asyncio.run(mock_manager.broadcast_to_debate(100, {"msg": "hello"}))

    # Since all connections in debate 100 failed, the debate key should be cleaned up completely
    assert 100 not in mock_manager.active_connections

def test_websocket_exception_cleanup():
    from app.services.socket_service import manager

    # Check that debate 999 doesn't have connections initially
    assert 999 not in manager.active_connections

    with client.websocket_connect("/ws/debate/999") as websocket:
        # Check connection is registered
        assert 999 in manager.active_connections
        assert len(manager.active_connections[999]) == 1

    # After exiting the context block, the WebSocket disconnects
    # Check connection was cleaned up
    assert 999 not in manager.active_connections

def test_cryptographic_anonymity():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Anonymity Test", "description": "Verify zero-linkage security"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post an anonymous argument
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Sensitive controversial topic viewpoint", "stance": "pro", "is_anonymous": True}, headers=headers)
    assert arg_res.status_code in [200, 201]
    arg_data = arg_res.json()
    
    # Verify API response hides details
    assert arg_data["user_id"] is None
    assert arg_data["username"] == "Anonymous"
    assert arg_data["is_anonymous"] is True
    arg_id = arg_data["id"]

    # 3. Read arguments back and verify anonymity
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    anon_arg = next(a for a in args_list if a["id"] == arg_id)
    assert anon_arg["user_id"] is None
    assert anon_arg["username"] == "Anonymous"
    assert anon_arg["is_anonymous"] is True

    # 4. Check database directly (Zero-Linkage confirmation)
    from app.utils.database import SessionLocal
    from app.models.argument import Argument
    db = SessionLocal()
    try:
        db_arg = db.query(Argument).filter(Argument.id == arg_id).first()
        assert db_arg is not None
        assert db_arg.user_id is None
        assert db_arg.username == "Anonymous"
        assert db_arg.is_anonymous is True
        assert db_arg.anonymous_hash is not None
        
        # Verify anonymous_hash matches expected SHA256(str(1) + SECRET_KEY)
        import hashlib
        expected_hash = hashlib.sha256(f"1:{SECRET_KEY}".encode()).hexdigest()
        assert db_arg.anonymous_hash == expected_hash
    finally:
        db.close()

    # 5. Flag the argument and check stats aggregation
    flag_res = client.post("/moderator/flag", json={"argument_id": arg_id, "reason": "offensive content"}, headers=headers)
    assert flag_res.status_code == 200

    stats_res = client.get("/users/me/stats", headers=headers)
    assert stats_res.status_code == 200
    stats_data = stats_res.json()
    # Should count the flagged anonymous argument
    assert stats_data["flags_received"] >= 1

def test_fact_check_challenge():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate and post argument
    debate_res = client.post("/debates", json={"title": "Challenge AI Test", "description": "Desc"}, headers=headers)
    debate_id = debate_res.json()["id"]
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "AI tutors always increase learning.", "stance": "pro"}, headers=headers)
    arg_id = arg_res.json()["id"]
    
    # 2. Fact check first
    fc_res = client.post("/moderator/fact-check", json={"argument_id": arg_id}, headers=headers)
    assert fc_res.status_code == 200
    
    # 3. Challenge the fact check (Rejected response fallback)
    challenge_res1 = client.post("/moderator/challenge", json={"argument_id": arg_id, "user_message": "No it is not wrong"}, headers=headers)
    assert challenge_res1.status_code == 200
    data1 = challenge_res1.json()
    assert data1["fact_check_status"] == "Disputed"
    assert "fact_check_challenge_history" in data1
    
    # 4. Challenge with proof/evidence keywords (Accepting response fallback)
    challenge_res2 = client.post("/moderator/challenge", json={"argument_id": arg_id, "user_message": "Here is the proof and study link"}, headers=headers)
    assert challenge_res2.status_code == 200
    data2 = challenge_res2.json()
    assert data2["fact_check_status"] == "Verified"

def test_ai_assistant():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Test general help question
    payload1 = {
        "message": "how does the fact check feature work?",
        "history": [],
        "current_path": "/"
    }
    res1 = client.post("/ai/assistant", json=payload1, headers=headers)
    assert res1.status_code == 200
    data1 = res1.json()
    assert "reply" in data1
    assert "navigate_to" in data1
    assert data1["navigate_to"] is None
    
    # 2. Test relocation intent (e.g. going to leaderboard)
    payload2 = {
        "message": "can you take me to the leaderboard page?",
        "history": [{"role": "user", "content": "hello"}],
        "current_path": "/profile"
    }
    res2 = client.post("/ai/assistant", json=payload2, headers=headers)
    assert res2.status_code == 200
    data2 = res2.json()
    assert "reply" in data2
    assert data2["navigate_to"] == "/leaderboard"

def test_argument_credibility():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Credibility Test Debate", "description": "Analyzing credibility"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post an argument and verify credibility fields are populated
    content = "According to an academic journal article from Nature https://nature.com/articles/123, research shows AI has a positive logical consistency."
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": content, "stance": "pro"}, headers=headers)
    assert arg_res.status_code in [200, 201]
    arg_data = arg_res.json()
    assert "credibility_score" in arg_data
    assert "credibility_breakdown" in arg_data
    assert arg_data["credibility_score"] is not None
    assert arg_data["credibility_score"] > 50

    # 3. Retrieve arguments and verify fields are present
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    assert len(args_list) > 0
    assert args_list[0]["credibility_score"] == arg_data["credibility_score"]

def test_argument_fallacy_detection():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Fallacy Test Debate", "description": "Analyzing logical fallacies"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post an argument containing an obvious ad hominem attack
    content = "You are a liar and clueless about science, so your argument is wrong."
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={
        "content": content,
        "stance": "con",
        "steelman_summary": "This debate is analyzing logical fallacies and testing fallacies."
    }, headers=headers)
    assert arg_res.status_code in [200, 201]
    arg_data = arg_res.json()
    assert "detected_fallacies" in arg_data
    assert arg_data["detected_fallacies"] is not None
    
    import json
    fallacies = json.loads(arg_data["detected_fallacies"])
    assert len(fallacies) > 0
    types = [f["type"] for f in fallacies]
    assert "Ad Hominem" in types

    # 3. Retrieve arguments and verify fields are present
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    assert len(args_list) > 0
    assert args_list[0]["detected_fallacies"] == arg_data["detected_fallacies"]

def test_argument_source_reputation():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Source Reputation Test Debate", "description": "Analyzing sources"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post an argument containing references to Nature and BBC
    content = "According to Nature article and reported by BBC news, the data is verified."
    arg_res = client.post(f"/debates/{debate_id}/arguments", json={"content": content, "stance": "pro"}, headers=headers)
    assert arg_res.status_code in [200, 201]
    arg_data = arg_res.json()
    assert "sources_reputation" in arg_data
    assert arg_data["sources_reputation"] is not None
    
    import json
    sources = json.loads(arg_data["sources_reputation"])
    assert len(sources) > 0
    categories = [s["category"] for s in sources]
    assert "Research Paper" in categories
    assert "News Article" in categories

    # 3. Retrieve arguments and verify fields are present
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    assert len(args_list) > 0
    assert args_list[0]["sources_reputation"] == arg_data["sources_reputation"]

def test_devils_advocate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Devils Advocate Test", "description": "Prevent echo chambers"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post 3 consecutive arguments in the 'pro' stance to trigger Devil's Advocate
    client.post(f"/debates/{debate_id}/arguments", json={"content": "AI is extremely beneficial for efficiency.", "stance": "pro", "devils_advocate": True}, headers=headers)
    client.post(f"/debates/{debate_id}/arguments", json={"content": "AI can analyze massive datasets quickly.", "stance": "pro", "devils_advocate": True}, headers=headers)
    
    # The third argument should trigger the Devil's Advocate!
    res = client.post(f"/debates/{debate_id}/arguments", json={"content": "AI is critical for modern scientific progress.", "stance": "pro", "devils_advocate": True}, headers=headers)
    assert res.status_code in [200, 201]

    # 3. Retrieve arguments and verify that a 'con' argument from "Devil's Advocate (AI)" is present
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    assert get_res.status_code == 200
    args_list = get_res.json()
    
    assert len(args_list) >= 4
    da_args = [a for a in args_list if a["username"] == "Devil's Advocate (AI)"]
    assert len(da_args) > 0
    assert da_args[0]["stance"] == "con"

def test_threaded_arguments():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create debate
    debate_res = client.post("/debates", json={"title": "Threaded Arguments Test", "description": "Tree hierarchy"}, headers=headers)
    debate_id = debate_res.json()["id"]
    
    # 2. Post root claim
    root_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Root claim about space exploration.", "stance": "pro"}, headers=headers)
    assert root_res.status_code in [200, 201]
    root_id = root_res.json()["id"]
    
    # 3. Reply to root claim (stance 'con' for counter-evidence)
    reply_res = client.post(f"/debates/{debate_id}/arguments", json={
        "content": "It is too expensive with high risk.",
        "stance": "con",
        "parent_id": root_id,
        "steelman_summary": "You claim that space exploration is a valid root claim."
    }, headers=headers)
    assert reply_res.status_code in [200, 201]
    reply_data = reply_res.json()
    assert reply_data["parent_id"] == root_id
    
    # 4. Fetch arguments and check tree linkage
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    args_list = get_res.json()
    assert len(args_list) == 2
    
    root_arg = [a for a in args_list if a["id"] == root_id][0]
    child_arg = [a for a in args_list if a["id"] == reply_data["id"]][0]
    
    assert root_arg["parent_id"] is None
    assert child_arg["parent_id"] == root_id

def test_threaded_devils_advocate():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    debate_res = client.post("/debates", json={"title": "Threaded Devils Advocate Test", "description": "Echo chamber prevention in threads"}, headers=headers)
    debate_id = debate_res.json()["id"]
    
    # Post root claim
    root_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Primary Claim", "stance": "pro"}, headers=headers)
    root_id = root_res.json()["id"]
    
    # Post 3 consecutive replies under root_id with the 'pro' stance (supporting evidence)
    client.post(f"/debates/{debate_id}/arguments", json={"content": "Evidence A.", "stance": "pro", "parent_id": root_id, "devils_advocate": True}, headers=headers)
    client.post(f"/debates/{debate_id}/arguments", json={"content": "Evidence B.", "stance": "pro", "parent_id": root_id, "devils_advocate": True}, headers=headers)
    
    # The third reply should trigger a Devil's Advocate reply under that same parent thread!
    res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Evidence C.", "stance": "pro", "parent_id": root_id, "devils_advocate": True}, headers=headers)
    assert res.status_code in [200, 201]
    
    # Fetch arguments and verify Devil's Advocate reply
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    args_list = get_res.json()
    
    # We should have root (1) + 3 user replies (3) + 1 DA reply (1) = 5 arguments
    assert len(args_list) >= 5
    
    da_args = [a for a in args_list if a["username"] == "Devil's Advocate (AI)" and a["parent_id"] == root_id]
    assert len(da_args) > 0
    assert da_args[0]["stance"] == "con"

def test_cognitive_bias_detector():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Post evaluate endpoint directly with sample arguments
    pro_text = "We should only look at successful examples. AI always succeeds."
    con_text = "I believe we should resist it, it will collapse everything."
    
    eval_res = client.post("/ai/evaluate", json={"argument_a": pro_text, "argument_b": con_text}, headers=headers)
    assert eval_res.status_code == 200
    
    eval_data = eval_res.json()["evaluation"]
    assert "detected_biases" in eval_data
    
    detected = eval_data["detected_biases"]
    assert "pro" in detected
    assert "con" in detected
    
    pro_biases = detected["pro"]
    con_biases = detected["con"]
    
    # Assert that all 3 requested bias categories are present for both sides
    pro_types = [b["bias_type"] for b in pro_biases]
    con_types = [b["bias_type"] for b in con_biases]
    
    for bias in ["Confirmation Bias", "Selection Bias", "Survivorship Bias"]:
        assert bias in pro_types
        assert bias in con_types

def test_steelman_validation_success():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Solar Energy Debate", "description": "Is solar energy ready for prime time?"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]
    
    # 2. Post a root pro argument
    root_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Solar panels generate clean electricity from the sun.", "stance": "pro"}, headers=headers)
    assert root_res.status_code in [200, 201]
    root_id = root_res.json()["id"]
    
    # 3. Post an opposing con argument with a valid summary (shares words and length >= 15)
    oppose_res = client.post(f"/debates/{debate_id}/arguments", json={
        "content": "However, solar panel manufacturing produces toxic waste.",
        "stance": "con",
        "parent_id": root_id,
        "steelman_summary": "You are saying solar panels generate clean electricity directly from solar rays."
    }, headers=headers)
    assert oppose_res.status_code in [200, 201]
    
    # 4. Verify it was saved with the steelman summary
    get_res = client.get(f"/debates/{debate_id}/arguments", headers=headers)
    args = get_res.json()
    opposing_arg = [a for a in args if a["id"] == oppose_res.json()["id"]][0]
    assert opposing_arg["steelman_summary"] == "You are saying solar panels generate clean electricity directly from solar rays."

def test_steelman_validation_failure():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Solar Energy Debate", "description": "Is solar energy ready for prime time?"}, headers=headers)
    debate_id = debate_res.json()["id"]
    
    # 2. Post a root pro argument
    root_res = client.post(f"/debates/{debate_id}/arguments", json={"content": "Solar panels generate clean electricity from the sun.", "stance": "pro"}, headers=headers)
    root_id = root_res.json()["id"]
    
    # 3. Try to oppose WITHOUT any summary -> should fail with 400
    oppose_fail1 = client.post(f"/debates/{debate_id}/arguments", json={
        "content": "Solar is bad.",
        "stance": "con",
        "parent_id": root_id
    }, headers=headers)
    assert oppose_fail1.status_code == 400
    assert "Steelman summary is required" in oppose_fail1.json()["detail"]
    
    # 4. Try to oppose with too short summary -> should fail with 400
    oppose_fail2 = client.post(f"/debates/{debate_id}/arguments", json={
        "content": "Solar is bad.",
        "stance": "con",
        "parent_id": root_id,
        "steelman_summary": "Too short"
    }, headers=headers)
    assert oppose_fail2.status_code == 400
    assert "Steelman verification failed: The summary is too short" in oppose_fail2.json()["detail"]
    
    # 5. Try to oppose with copy-pasted summary -> should fail with 400
    oppose_fail3 = client.post(f"/debates/{debate_id}/arguments", json={
        "content": "Solar is bad.",
        "stance": "con",
        "parent_id": root_id,
        "steelman_summary": "Solar panels generate clean electricity from the sun."
    }, headers=headers)
    assert oppose_fail3.status_code == 400
    assert "Steelman verification failed: You have copied the opponent's argument verbatim" in oppose_fail3.json()["detail"]


def test_get_debate_perspectives():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Universal Basic Income (UBI)", "description": "Baseline wage debate"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Get perspectives
    resp = client.get(f"/debates/{debate_id}/perspectives", headers=headers)
    assert resp.status_code == 200
    
    data = resp.json()
    assert "topic" in data
    assert "perspectives" in data
    assert len(data["perspectives"]) >= 3
    
    for p in data["perspectives"]:
        assert "name" in p
        assert "stance" in p
        assert "core_thesis" in p
        assert "key_arguments" in p
        assert isinstance(p["key_arguments"], list)
        assert len(p["key_arguments"]) == 3


def test_opinion_evolution():
    import uuid
    uid = uuid.uuid4().hex[:6]
    username = f"evouser_{uid}"
    email = f"evo_{uid}@example.com"
    password = "evopassword"

    # 1. Register a new user
    user_data = {
        "username": username,
        "email": email,
        "password": password
    }
    reg_res = client.post("/auth/register", json=user_data)
    assert reg_res.status_code in [200, 201]
    
    # 2. Login to get the token
    login_res = client.post("/auth/login", json={
        "email": email,
        "password": password
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Create a debate
    debate_res = client.post(
        "/debates",
        json={"title": f"Opinion Evolution Test Debate {uid}", "description": "Testing opinion shifts"},
        headers=headers
    )
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 3b. Fetch initial leaderboard score for dynamic comparison
    leaderboard_res0 = client.get("/leaderboard", headers=headers)
    assert leaderboard_res0.status_code == 200
    leaderboard0 = leaderboard_res0.json()
    user_entry0 = next((u for u in leaderboard0 if u["name"] == username), None)
    initial_score = user_entry0["points"] if user_entry0 else 1000
    
    # 4. Post an initial opinion
    initial_op = {
        "stage": "Initial Position",
        "position": "Strongly Against",
        "reason": "Initial reaction",
        "trigger_argument_id": None
    }
    op_res1 = client.post(f"/debates/{debate_id}/opinion-evolution", json=initial_op, headers=headers)
    assert op_res1.status_code in [200, 201]
    op1_data = op_res1.json()
    assert op1_data["stage"] == "Initial Position"
    assert op1_data["position"] == "Strongly Against"
    assert op1_data["username"] == username
    
    # 5. Fetch opinion evolution history
    history_res1 = client.get(f"/debates/{debate_id}/opinion-evolution", headers=headers)
    assert history_res1.status_code == 200
    history1 = history_res1.json()
    assert len(history1) >= 1
    assert any(h["position"] == "Strongly Against" and h["username"] == username for h in history1)
    
    # 6. Check leaderboard score
    leaderboard_res1 = client.get("/leaderboard", headers=headers)
    assert leaderboard_res1.status_code == 200
    leaderboard1 = leaderboard_res1.json()
    user_entry1 = next((u for u in leaderboard1 if u["name"] == username), None)
    assert user_entry1 is not None
    # Expected points: initial_score + 1 * 10 (one evolution) = initial_score + 10
    assert user_entry1["points"] == initial_score + 10
    
    # 7. Post a stance update with a different position
    update_op = {
        "stage": "After Counterargument",
        "position": "Neutral",
        "reason": "Felt convinced by new perspectives",
        "trigger_argument_id": None
    }
    op_res2 = client.post(f"/debates/{debate_id}/opinion-evolution", json=update_op, headers=headers)
    assert op_res2.status_code in [200, 201]
    
    # 8. Check leaderboard score again
    leaderboard_res2 = client.get("/leaderboard", headers=headers)
    assert leaderboard_res2.status_code == 200
    leaderboard2 = leaderboard_res2.json()
    user_entry2 = next((u for u in leaderboard2 if u["name"] == username), None)
    assert user_entry2 is not None
    # Expected points: initial_score + 2 * 10 (two evolutions) + 100 (mind evolved bonus) = initial_score + 120
    assert user_entry2["points"] == initial_score + 120


def test_citation_dumping_penalty():
    token = create_test_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Create a debate
    debate_res = client.post("/debates", json={"title": "Citation Dumping Test", "description": "Comparing quality vs quantity"}, headers=headers)
    assert debate_res.status_code in [200, 201]
    debate_id = debate_res.json()["id"]

    # 2. Post a citation-dumping argument (20 links, no explanation)
    dumping_content = (
        "Check these links: https://example.com/1 https://example.com/2 https://example.com/3 "
        "https://example.com/4 https://example.com/5 https://example.com/6 https://example.com/7 "
        "https://example.com/8 https://example.com/9 https://example.com/10 https://example.com/11 "
        "https://example.com/12 https://example.com/13 https://example.com/14 https://example.com/15 "
        "https://example.com/16 https://example.com/17 https://example.com/18 https://example.com/19 "
        "https://example.com/20"
    )
    dump_res = client.post(f"/debates/{debate_id}/arguments", json={"content": dumping_content, "stance": "pro"}, headers=headers)
    assert dump_res.status_code in [200, 201]
    dump_data = dump_res.json()
    
    # Verify the citation dumping penalty is present in the breakdown and the score is penalized
    assert "credibility_score" in dump_data
    assert "credibility_breakdown" in dump_data
    
    import json
    breakdown_dump = json.loads(dump_data["credibility_breakdown"])
    assert "citation_dumping" in breakdown_dump
    assert breakdown_dump["citation_dumping"] == -40
    
    # 3. Post a high-quality argument (2 studies with thorough explanation)
    good_content = (
        "According to a peer-reviewed study in the journal Nature (https://nature.com/articles/1), "
        "research demonstrates that a structured reasoning process significantly improves the overall "
        "quality of argumentative discourse. Another clinical trial published in Science (https://science.org/articles/2) "
        "confirms these findings with extensive empirical evidence and a rigorous methodology. "
        "Therefore, rather than simply dumping a long list of citations, arguments are far more persuasive "
        "when each referenced source is accompanied by a detailed explanation that connects the evidence "
        "back to the core thesis statement."
    )
    good_res = client.post(f"/debates/{debate_id}/arguments", json={"content": good_content, "stance": "pro"}, headers=headers)
    assert good_res.status_code in [200, 201]
    good_data = good_res.json()
    
    breakdown_good = json.loads(good_data["credibility_breakdown"])
    assert "citation_dumping" in breakdown_good
    assert breakdown_good["citation_dumping"] == 0
    
    # Quality > quantity: the structured argument must score higher
    assert good_data["credibility_score"] > dump_data["credibility_score"]



