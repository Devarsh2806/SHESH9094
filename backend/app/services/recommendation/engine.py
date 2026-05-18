import logging
import math
from typing import List, Dict, Any, Set
from app.models.user import User

logger = logging.getLogger("SHESH9094_SENTINEL")

class IntelligenceEngine:
    """
    Sovereign Recommendation Engine: Personalizes the intelligence feed based on professional nodes.
    Aligns research artifacts with the researcher's professional tier (Aspirant, Scholar, Expert).
    Implements Anti-Echo-Chamber (HHI) logic to prevent information silos.
    """
    def __init__(self):
        # Weighting factors for different professional tiers
        self.tier_priorities = {
            "STUDENT": ["Foundations", "Geography", "Introduction"],
            "ASPIRANT": ["UPSC", "GS Paper", "Current Affairs", "International Relations"],
            "EXPERT": ["Deep Analysis", "Policy Review", "Strategic Geopolitics"],
            "SCHOLAR": ["Research Papers", "Historical Context", "Comparative Politics"],
            "ADMIN": ["System Diagnostics", "User Engagement", "Global Node Status"]
        }
        self.hhi_threshold = 0.35 # Threshold for echo-chamber detection

    async def get_personalized_feed(self, user: User, candidates: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Filters and ranks intelligence candidates using the professional tier matrix.
        Implements HHI diversity scoring to proactively inject counter-perspectives.
        """
        logger.info(f"Sovereign Neural Filtering: Calibrating Node {user.id} (Tier: {user.role_clearance})")
        
        priorities = self.tier_priorities.get(user.role_clearance, ["General"])
        
        # 1. Calculate Baseline Relevance
        scored_candidates = []
        for article in candidates:
            base_score = 0.4
            title = article.get("title", "").lower()
            desc = article.get("description", "").lower()
            
            for keyword in priorities:
                kw_lower = keyword.lower()
                if kw_lower in title: base_score += 0.2
                elif kw_lower in desc: base_score += 0.1
            
            article["relevance_score"] = min(1.0, base_score)
            scored_candidates.append(article)

        # 2. HHI Diversity Computation
        # We calculate the 'Concentration Index' of the current candidate pool as a proxy for feed diversity
        source_counts = {}
        for a in scored_candidates:
            source = a.get("source", "Unknown")
            source_counts[source] = source_counts.get(source, 0) + 1
        
        total = len(scored_candidates)
        hhi = sum((count/total)**2 for count in source_counts.values()) if total > 0 else 1.0

        logger.info(f"HHI Monitoring: Current Source Concentration = {round(hhi, 4)}")

        # 3. Anti-Echo-Chamber Injection
        # Sigmoid-based injection probability if HHI exceeds threshold
        injection_prob = 1 / (1 + math.exp(-10 * (hhi - self.hhi_threshold)))
        
        final_feed = sorted(scored_candidates, key=lambda x: x["relevance_score"], reverse=True)

        if hhi > self.hhi_threshold:
            logger.warning(f"Echo-Chamber Detected: Probability of Diversity Injection = {round(injection_prob * 100, 2)}%")
            # Identify 'Minority Nodes' (sources under-represented in the top feed)
            top_sources = {a["source"] for a in final_feed[:5]}
            minority_content = [a for a in final_feed[5:] if a["source"] not in top_sources]
            
            if minority_content:
                # Inject top minority content into prime positions
                injection_count = min(len(minority_content), 2)
                for i in range(injection_count):
                    # Boost minority content to top of feed
                    article = minority_content[i]
                    article["relevance_score"] += 0.3
                    article["diversity_boost"] = True

        # Re-sort after potential injection boosts
        final_feed.sort(key=lambda x: x["relevance_score"], reverse=True)

        # Metadata for UI
        for article in final_feed:
            article["hhi_context"] = hhi
            article["diversity_status"] = "Balanced" if hhi < self.hhi_threshold else "Diversity-Augmented"

        return final_feed

recommendation_engine = IntelligenceEngine()
