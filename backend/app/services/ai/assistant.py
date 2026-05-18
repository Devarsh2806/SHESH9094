import logging
from app.services.ai_service import client as ai_client

logger = logging.getLogger("SHESH9094_AI_ASSISTANT")

async def get_ai_assistant_reply(message: str, user_role: str, context: str = "") -> dict:
    """Diamond Assistant: Context-aware research and analysis node."""
    system_prompt = f"""
    You are the SHESH9094 Sovereign AI assistant. 
    You are assisting a user with the role: {user_role}. 
    Provide high-depth, factual, and analytical responses.
    If context is provided, use it to ground your answer.
    """
    
    user_prompt = message
    if context:
        user_prompt = f"Context: {context}\n\nQuestion: {message}"
        
    try:
        completion = await ai_client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            model="llama-3.1-8b-instant",
            temperature=0.4
        )
        return {
            "reply": completion.choices[0].message.content,
            "status": "success"
        }
    except Exception as e:
        logger.error(f"Assistant Error: {e}")
        return {
            "reply": "Assistant node offline. Please verify telemetry connection.",
            "status": "failed"
        }
