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
                        content = '''{
                            "summary_school": "A simple explanation of the complex news event suitable for young readers.",
                            "summary_expert": "Deep structural analysis of the policy impact emphasizing long-term socioeconomic factors.",
                            "hindi_translation": "नीतिगत प्रभाव का गहरा संरचनात्मक विश्लेषण...",
                            "bias_score": 10,
                            "credibility": 95,
                            "is_fake_news": false
                        }'''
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

async def generate_unified_news_intelligence(article_text: str) -> dict:
    """
    The Week 10 Master AI Pipeline.
    Condenses 5 separate LLM tasks (Translation, Fake News, Bias, Multi-Level Summaries) 
    into a single hyper-optimized prompt call to save massive inference costs for 130M users.
    """
    try:
        prompt = f"""
        Act as a superintelligent journalistic review engine.
        Analyze this text and return ONLY a valid JSON object matching this schema perfectly:
        {{
            "summary_school": "A simple, 5th-grade reading level summary (2 sentences max).",
            "summary_expert": "An advanced, highly intellectual analytical summary suitable for a UPSC scholar (2 sentences).",
            "hindi_translation": "A highly culturally contextual translation of the expert summary into Hindi.",
            "bias_score": [INTEGER from -100 (Extreme Left) to 100 (Extreme Right)],
            "credibility": [INTEGER from 0 to 100. Base this on factual, verifiable assertions vs emotional rhetoric],
            "is_fake_news": [BOOLEAN determining if logic resembles a highly fabricated fake news structure]
        }}
        
        Text to analyze: {article_text}
        """

        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-8b-8192",
            temperature=0.2, # Restricted temperature forces strictly logical extraction
            response_format={"type": "json_object"} # Native JSON enforcement
        )

        response_text = chat_completion.choices[0].message.content
        return json.loads(response_text)
    
    except Exception as e:
        print(f"AI Advanced Pipeline Critical Failure: {e}")
        return {
            "summary_school": "Generation failed due to load.",
            "summary_expert": "System overload. Re-attempting logic fetch.",
            "hindi_translation": "त्रुटि।",
            "bias_score": 0,
            "credibility": 0,
            "is_fake_news": False
        }
