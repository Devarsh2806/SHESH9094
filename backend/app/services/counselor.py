from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from app.models.user import User
from app.models.article import Article

class CounselorService:
    """
    SHESH9094 DIAMOND COUNSELOR: Personal AI Academic Advisor.
    Analyzes student footprints to provide career and exam guidance.
    """

    async def get_study_recommendation(self, user: User, reading_history: List[Article]) -> Dict[str, Any]:
        """
        Analyzes reading patterns to recommend specific GS Papers or topics.
        """
        # Aggregate category interests
        topic_counts = {}
        for article in reading_history:
            topic_counts[article.category] = topic_counts.get(article.category, 0) + 1
        
        # Sort topics by interest
        sorted_topics = sorted(topic_counts.items(), key=lambda x: x[1], reverse=True)
        top_topic = sorted_topics[0][0] if sorted_topics else "General Knowledge"

        # Logic for "Blind Spots"
        all_pillars = ["Polity", "Economy", "History", "Environment", "Science & Tech"]
        blind_spots = [p for p in all_pillars if p not in topic_counts or topic_counts[p] < 2]

        return {
            "primary_focus": top_topic,
            "blind_spots": blind_spots,
            "readiness_index": self._calculate_readiness(user, reading_history),
            "next_action": f"Focus on {blind_spots[0]} if you want a balanced 2026 attempt." if blind_spots else "Maintain consistency."
        }

    def _calculate_readiness(self, user: User, history: List[Article]) -> int:
        """
        Heuristic score for UPSC readiness.
        """
        score = 40 # Base
        score += min(len(history), 20) # More articles = better
        score += (user.current_streak or 0) * 2 # Consistency bonus
        
        return min(score, 98) # Keep it humble

    async def generate_mock_interview_questions(self, topic: str) -> List[str]:
        """
        Generates contextual UPSC-style interview questions.
        """
        templates = [
            f"Given the recent developments in {topic}, how should India balance its strategic autonomy with global expectations?",
            f"What are the ethical implications of the current policy trends in {topic}?",
            f"If you were a bureaucrat tackling a crisis in {topic}, what would be your first 3 steps?"
        ]
        return templates

counselor_service = CounselorService()
