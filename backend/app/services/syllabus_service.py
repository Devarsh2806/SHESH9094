import logging
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text

logger = logging.getLogger("SHESH9094_SYLLABUS")

UPSC_SYLLABUS_MAP = {
    "GS1": ["History", "Geography", "Heritage", "Society", "Culture", "Art"],
    "GS2": ["Polity", "Governance", "Constitution", "Social Justice", "International Relations", "Judiciary", "Parliament"],
    "GS3": ["Economy", "Agriculture", "Science", "Technology", "Environment", "Internal Security", "Disaster Management", "Bio-diversity"],
    "GS4": ["Ethics", "Integrity", "Aptitude", "Case Studies", "Morality", "Values"]
}

def map_article_to_upsc_gs(category_name: str, topic_names: list) -> str:
    """Maps article attributes to UPSC Civil Services General Studies papers."""
    for gs_paper, keywords in UPSC_SYLLABUS_MAP.items():
        if category_name in keywords:
            return gs_paper
            
    counts = {"GS1": 0, "GS2": 0, "GS3": 0, "GS4": 0}
    for topic in topic_names:
        for gs_paper, keywords in UPSC_SYLLABUS_MAP.items():
            if any(k.lower() in topic.lower() for k in keywords):
                counts[gs_paper] += 1
                
    max_paper = max(counts, key=counts.get)
    return max_paper if counts[max_paper] > 0 else "General"

def get_upsc_relevance_explanation(gs_paper: str) -> str:
    explanations = {
        "GS1": "This intelligence node impacts Indian Heritage, Global Geography, or the World History matrix.",
        "GS2": "Mapped to GS2: Governance node detected. Impact observed in constitutional processes or political ethics.",
        "GS3": "Node active in Technology, Economic Development, or National Security domains. Essential for GS3 mastery.",
        "GS4": "Integrity node triggered. Content relates to human values or administrative ethics.",
        "General": "Cross-domain intelligence. High breadth relevance across multiple academic nodes."
    }
    return explanations.get(gs_paper, explanations["General"])
