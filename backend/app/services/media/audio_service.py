import os
import logging
from gtts import gTTS
from uuid import uuid4

logger = logging.getLogger("SHESH9094_SENTINEL")

class DiamondAudioService:
    """
    Sovereign Audio Synthesis: Converts high-depth intelligence artifacts into
    audio briefings for the Diamond Intelligence Pod.
    """
    def __init__(self, storage_path: str = None):
        if storage_path is None:
            # Anchor to the backend root directory
            base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            self.storage_path = os.path.join(base_dir, "storage", "audio")
        else:
            self.storage_path = storage_path
            
        if not os.path.exists(self.storage_path):
            os.makedirs(self.storage_path, exist_ok=True)

    def synthesize_briefing(self, text: str, user_id: str) -> str:
        """
        Synthesizes text into an MP3 artifact.
        Returns the relative path to the generated file.
        """
        try:
            # Generate atomic filename
            filename = f"briefing_{user_id}_{uuid4().hex[:8]}.mp3"
            filepath = os.path.join(self.storage_path, filename)
            
            # Perform synthesis
            logger.info(f"Audio Handshake: Synthesizing briefing for node {user_id}")
            tts = gTTS(text=text, lang='en', slow=False)
            tts.save(filepath)
            
            return filename
        except Exception as e:
            logger.error(f"Synthesis Failure: Node handshake interrupted: {str(e)}")
            raise e

audio_service = DiamondAudioService()
