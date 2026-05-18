import json
import logging
from app.services.ai_service import client as ai_client

logger = logging.getLogger("SHESH9094_AI_NER")

async def extract_knowledge_entities(text: str) -> dict:
    """Knowledge Extraction: Identifies core entities and relations for the 3D graph."""
    prompt = f"""
    Extract key entities from the following text for a knowledge mapping system.
    Return a JSON object with:
    - people: List of names
    - locations: List of places
    - organizations: List of institutions
    - dates: List of specific dates referenced
    - relations: List of strings like "Entity A -> Relation -> Entity B"

    Text: {text[:2000]}
    """
    try:
        completion = ai_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.1-8b-instant",
            temperature=0.1,
            response_format={"type": "json_object"}
        )
        return json.loads(completion.choices[0].message.content)
    except Exception as e:
        logger.error(f"NER Error: {e}")
        return {
            "people": [], "locations": [], "organizations": [], "dates": [], "relations": []
        }
