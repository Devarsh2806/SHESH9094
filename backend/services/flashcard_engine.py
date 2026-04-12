import os
import json
from groq import Groq

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "mock_key")

class MockGroqClient:
    class chat:
        class completions:
            @staticmethod
            def create(*args, **kwargs):
                class MockChoice:
                    class message:
                        content = '''{"flashcards": [
                            {"question": "How does SHESH9094 process legislative tracking?", "answer": "By natively extracting discrepancies without bias using Groq logic."}
                        ]}'''
                class MockResponse:
                    choices = [MockChoice()]
                return MockResponse()

try:
    if GROQ_API_KEY and GROQ_API_KEY not in ["gsk_your_free_groq_key_here", "mock_key"]:
        client = Groq(api_key=GROQ_API_KEY)
    else:
        client = MockGroqClient()
except Exception:
    client = MockGroqClient()

async def generate_article_flashcards(article_text: str) -> list:
    """Takes complex News Text, extracts the most crucial educational facts, and dynamically constructs Spaced Repetition Flashcards."""
    prompt = f"""
    Act as a strictly logical, high-level UPSC Civil Services Examiner.
    Extract the 3 most vital, testable facts from the following text and convert them into Q/A flashcards.
    Return ONLY a JSON object exactly matching this schema:
    {{
        "flashcards": [
            {{"question": "The question text.", "answer": "The rigid, factual answer text."}}
        ]
    }}
    Text: {article_text}
    """
    try:
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-8b-8192",
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        data = json.loads(chat_completion.choices[0].message.content)
        return data.get("flashcards", [])
    except Exception as e:
        print(f"Flashcard Educational Engine Critical Error: {e}")
        return [{"question": "Error generating flashcard structure.", "answer": "System Failure Engine Load."}]
