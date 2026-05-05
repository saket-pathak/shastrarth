from openai import OpenAI

client = OpenAI()

def generate_argument(topic, stance):
    prompt = f"Give a strong argument for {stance} on topic: {topic}"
    
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}]
    )
    
    return response.choices[0].message.content