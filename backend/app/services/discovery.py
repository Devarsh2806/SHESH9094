from typing import List, Dict, Any
import json
from app.models.article import Article

class DiscoveryService:
    """
    SHESH9094 DISCOVERY: Management of global intelligence nodes.
    Responsible for source vetting and category mapping.
    """

    def __init__(self):
        # Master Nodes (Production Snapshot)
        self.master_sources = [
            {"name": "The Hindu", "region": "National (India)", "bias": "Neutral", "credibility": 98, "type": "Legacy Mainstream"},
            {"name": "Indian Express", "region": "National (India)", "bias": "Neutral", "credibility": 96, "type": "Analytical"},
            {"name": "Reuters", "region": "Global", "bias": "Minimal", "credibility": 99, "type": "Wire Service"},
            {"name": "PIB", "region": "Government", "bias": "State-Aligned", "credibility": 100, "type": "Official Node"},
            {"name": "ORF Online", "region": "Research", "bias": "Analytical", "credibility": 94, "type": "Think Tank"},
            {"name": "LiveLaw", "region": "Legal", "bias": "Neutral", "credibility": 98, "type": "Specialized"}
        ]

    async def get_all_sources(self) -> List[Dict[str, Any]]:
        """
        Returns the full list of verified intelligence nodes.
        """
        return self.master_sources

    async def get_hubs(self) -> List[Dict[str, Any]]:
        """
        Returns the core GS-Paper intelligence hubs.
        """
        return [
            {"id": "gs1", "name": "History & Heritage", "count": 142, "color": "#EF4444"},
            {"id": "gs2", "name": "Polity & Governance", "count": 256, "color": "#3B82F6"},
            {"id": "gs3", "name": "Economy & Tech", "count": 312, "color": "#10B981"},
            {"id": "gs4", "name": "Ethics & Integrity", "count": 89, "color": "#8B5CF6"},
            {"id": "ir", "name": "International Relations", "count": 178, "color": "#F59E0B"}
        ]

    async def map_article_to_nodes(self, article: Article) -> List[str]:
        """
        Identifies which intelligence nodes are tracking this specific article.
        """
        nodes = []
        if article.source in [s["name"] for s in self.master_sources]:
            nodes.append("Primary Node")
        
        # Heuristic for multi-node tracking
        if article.category in ["Polity", "GS2"]:
            nodes.append("Civil Services Node Alpha")
            
        return nodes

discovery_service = DiscoveryService()
