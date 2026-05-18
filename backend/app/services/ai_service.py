import os
import json
import logging
from groq import AsyncGroq
from app.core.config import settings

logger = logging.getLogger("SHESH9094_AI")

# Diamond AI Node: Logic Handshake Layer
GROQ_API_KEY = settings.GROQ_API_KEY

if not GROQ_API_KEY or "your_free_groq_key" in GROQ_API_KEY:
    logger.warning("GROQ_API_KEY is missing or invalid. AI features will fail.")

# Production Requirement: We do not catch exceptions here.
# If the key is invalid and a request is made, it MUST fail honestly.
client = AsyncGroq(api_key=GROQ_API_KEY) if GROQ_API_KEY and "your_free_groq_key" not in GROQ_API_KEY else None

async def generate_unified_news_intelligence(article_text: str, role: str = "Aspirant") -> dict:
    """
    Core Intelligence Pipeline: Analyzes artifacts for multi-tier summarization
    and generates the News-to-UPSC MCQ pipeline logic.
    """
    
    # Contextual Prompting: Tailored for the 15-novelty claim
    prompt = f"""
    Analyze this news text as a senior intelligence officer and educational expert.
    
    Return a valid JSON object with the following schema:
    - ai_summary: 2-sentence formal overview.
    - summary_school: ELI5 version for beginners.
    - summary_expert: Critical policy-layer analysis.
    - bias_score: 0 to 100 (0=neutral, 100=extreme).
    - credibility: 0 to 100 based on factual grounding.
    - sentiment: "Positive", "Negative", or "Neutral".
    
    # UPSC INTELLIGENCE (Required for 'Aspirant' role):
    - upsc_relevance_score: 0 to 100.
    - syllabus_mapping: One of ["GS1", "GS2", "GS3", "GS4", "CSAT", "N/A"].
    - topic_tag: Specific syllabus topic (e.g., "Polity: Federalism").
    - summary_bullet: 3-5 concise, high-impact bullet points.
    - summary_analyst: Data-driven trend analysis and future projections.
    - mcq: {{
        "question": "A conceptual UPSC Prelims-style MCQ based on this text.",
        "options": ["A", "B", "C", "D"],
        "answer": "The correct option text",
        "explanation": "Why this answer is correct in the context of the syllabus."
      }}
    
    Text: {article_text[:4000]}
    """
    
    if not client:
        raise ValueError("AI Inference unavailable. GROQ_API_KEY is not configured.")

    try:
        completion = await client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        intel = json.loads(completion.choices[0].message.content)
        
        # Calibration: Ensure relevance score is present
        if "upsc_relevance_score" not in intel:
            intel["upsc_relevance_score"] = 50 # Default safe signal
            
        logger.info(f"Intelligence Synthesized: UPSC Relevance = {intel.get('upsc_relevance_score')}%")
        return intel

    except Exception as e:
        logger.error(f"Sovereign AI Node Failure: {e}")
        raise  # Bubble the exception to the API layer so the client gets a clean 500 error
