import json
import logging
from app.services.ai_service import client

logger = logging.getLogger("SHESH9094_FLASHCARDS")

async def generate_article_flashcards(article_text: str) -> list:
    """Takes complex News Text and constructs Diamond Spaced Repetition Flashcards."""
    prompt = f"""
    Act as a strictly logical UPSC Civil Services Examiner.
    Extract the 3 most vital, testable facts from the following text and convert them into Q/A flashcards.
    Return ONLY a JSON object exactly matching this schema:
    {{
        "flashcards": [
            {{"question": "The question text.", "answer": "The factual answer text."}}
        ]
    }}
    Text: {article_text[:4000]}
    """
    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        data = json.loads(completion.choices[0].message.content)
        return data.get("flashcards", [])
    except Exception as e:
        logger.error(f"Flashcard Engine Failure: {e}")
        return [{"question": "Error generating intelligence nodes.", "answer": "System processing logic reset."}]

def compute_sm2_schedule(performance_score: int, repetition: int, easiness_factor: float, interval: int):
    """Calculates next review interval based on the official SM-2 Spaced Repetition logic."""
    new_ef = easiness_factor + (0.1 - (5 - performance_score) * (0.08 + (5 - performance_score) * 0.02))
    if new_ef < 1.3:
        new_ef = 1.3
        
    if performance_score >= 3:
        if repetition == 0:
            new_interval = 1
        elif repetition == 1:
            new_interval = 6
        else:
            new_interval = round(interval * new_ef)
        new_repetition = repetition + 1
    else:
        new_interval = 1
        new_repetition = 0
        
    return {
        "repetition": new_repetition,
        "easiness_factor": new_ef,
        "interval": new_interval
    }
