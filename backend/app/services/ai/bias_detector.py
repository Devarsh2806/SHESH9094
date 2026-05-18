import json
import logging
from app.services.ai_service import client as ai_client

logger = logging.getLogger("SHESH9094_AI_BIAS")

async def analyze_bias_and_framing(text: str) -> dict:
    """Bias Matrix: Analyzes political and ideological framing of a news node."""
    prompt = f"""
    Analyze the following news text for ideological and framing bias.
    Return a JSON object with:
    - bias_label: "Left", "Right", or "Neutral"
    - bias_score: -1.0 to 1.0 (-1.0 is extreme left, 1.0 is extreme right)
    - framing_analysis: 1-sentence analysis of the narrative framing.
    - neutral_rewrite: A neutral, fact-based headline for the text.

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
        logger.error(f"Bias Analysis Error: {e}")
        return {
            "bias_label": "Unknown",
            "bias_score": 0.0,
            "framing_analysis": "System node failure during bias mapping.",
            "neutral_rewrite": "Archive identification failed."
        }
