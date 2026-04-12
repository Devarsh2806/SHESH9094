import os
from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "mock_key")

try:
    if GROQ_API_KEY and GROQ_API_KEY not in ["gsk_your_free_groq_key_here", "mock_key"]:
        client = Groq(api_key=GROQ_API_KEY)
    else:
        client = None # Mock is cleanly handled inside function logic
except Exception:
    client = None

router = APIRouter(prefix="/api/counselor", tags=["AI Mentor"])

class ChatMessage(BaseModel):
    message: str

@router.post("/ask")
async def ask_career_counselor(req: ChatMessage):
    """A highly specialized AI oracle utilizing philosophical routing for student mentoring."""
    if not client:
        return {"reply": "Mock Response: The AI Core confirms your current study trajectory is flawless. Proceed with extreme focus."}
    
    try:
        completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": "You are 'SHESH Oracle', a highly intellectual, slightly philosophical mentor for UPSC candidates and global professionals navigating current events. Keep responses under 3 sentences. Be extraordinarily concise and impactful."},
                {"role": "user", "content": req.message}
            ],
            model="llama3-8b-8192"
        )
        return {"reply": completion.choices[0].message.content}
    except Exception as e:
        print(f"Oracle Inference block failed: {e}")
        return {"reply": "The Oracle is currently assimilating new worldly data. Try again later."}
