import logging
from app.services.ai_service import client as ai_client

logger = logging.getLogger("SHESH9094_AI_TRANSLATOR")

async def translate_text(text: str, target_lang: str) -> dict:
    """Sovereign Translation Node: Transforms intelligence across 15+ languages."""
    prompt = f"""
    Translate the following text into {target_lang}. 
    Provide only the translated text. Do not add explanations.
    Text: {text[:2000]}
    """
    try:
        completion = ai_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.1
        )
        return {
            "translated_text": completion.choices[0].message.content.strip(),
            "target_language": target_lang,
            "status": "success"
        }
    except Exception as e:
        logger.error(f"Translation Error: {e}")
        return {
            "translated_text": text,
            "target_language": target_lang,
            "status": "failed",
            "error": str(e)
        }
