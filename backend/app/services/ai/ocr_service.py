import google.generativeai as genai
from app.core.config import settings
import logging

logger = logging.getLogger("SHESH9094_AI_OCR")

class DiamondOCRService:
    def __init__(self):
        if settings.GOOGLE_API_KEY:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    async def extract_intelligence(self, image_bytes: bytes) -> str:
        """
        AI Vision Ingestion: Converts physical clipping into digital intelligence artifacts.
        """
        if not self.model:
            return "DIGITAL_INGESTION_FAILED: No Gemini API Key provided."

        try:
            # Prepare image part
            image_part = {
                "mime_type": "image/jpeg",
                "data": image_bytes
            }
            
            prompt = """
            Act as an elite field intelligence agent. 
            Extract all text from this physical newspaper clipping or note. 
            Focus on key facts, dates, and people. 
            Format the output as a clean, structured intelligence report.
            """
            
            response = self.model.generate_content([prompt, image_part])
            return response.text
        except Exception as e:
            logger.error(f"OCR Ingestion Error: {e}")
            return f"INGESTION_ERROR: {str(e)}"

ocr_service = DiamondOCRService()
