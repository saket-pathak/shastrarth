def evaluate_debate(arg1, arg2):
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