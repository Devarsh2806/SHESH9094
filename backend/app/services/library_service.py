import json
import os
from typing import List, Dict

class LibraryService:
    """
    Manages digital library assets: Books, Research Papers, and User-contributed Notes.
    """
    
    BOOKS_DB = [
        {"id": 1, "title": "Indian Polity", "author": "M. Laxmikanth", "category": "Polity", "type": "Textbook", "rating": 4.9, "desc": "The definitive guide to the Indian Constitution and political system.", "trending": True},
        {"id": 2, "title": "The Discovery of India", "author": "Jawaharlal Nehru", "category": "History", "type": "History", "rating": 4.8, "desc": "A panoramic view of India's history, culture and philosophy.", "trending": True},
        {"id": 3, "title": "Economic Survey 2025-26", "author": "Govt of India", "category": "Economy", "type": "Report", "rating": 5.0, "desc": "Official document outlining the state of the Indian economy.", "trending": True},
        {"id": 4, "title": "The Story of My Experiments with Truth", "author": "M.K. Gandhi", "category": "Biography", "type": "Biography", "rating": 4.9, "desc": "Autobiography of Mahatma Gandhi.", "trending": False},
        {"id": 5, "title": "Gitanjali", "author": "Rabindranath Tagore", "category": "Literature", "type": "Poetry", "rating": 4.8, "desc": "Nobel prize-winning collection of poems.", "trending": False},
        {"id": 6, "title": "Sapiens: A Brief History of Humankind", "author": "Yuval Noah Harari", "category": "General", "type": "General", "rating": 4.9, "desc": "Explores the history and evolution of homo sapiens.", "trending": True},
        {"id": 7, "title": "The Republic", "author": "Plato", "category": "Philosophy", "type": "Philosophy", "rating": 4.7, "desc": "Foundational text of Western political philosophy.", "trending": False},
        {"id": 8, "title": "Wealth of Nations", "author": "Adam Smith", "category": "Economy", "type": "Philosophy", "rating": 4.5, "desc": "The birth of modern economics.", "trending": False},
        {"id": 9, "title": "Wings of Fire", "author": "A.P.J. Abdul Kalam", "category": "Biography", "type": "Biography", "rating": 4.9, "desc": "Autobiography of the Missile Man of India.", "trending": True},
        {"id": 10, "title": "India After Gandhi", "author": "Ramachandra Guha", "category": "History", "type": "History", "rating": 4.8, "desc": "The history of the world's largest democracy.", "trending": True},
        {"id": 11, "title": "NCERT Class 12 History", "author": "NCERT", "category": "History", "type": "Textbook", "rating": 4.6, "desc": "Essential themes in Indian history.", "trending": False},
        {"id": 12, "title": "NCERT Class 12 Economy", "author": "NCERT", "category": "Economy", "type": "Textbook", "rating": 4.6, "desc": "Introductory macro and micro economics.", "trending": False},
        {"id": 13, "title": "The Prince", "author": "Niccolò Machiavelli", "category": "Philosophy", "type": "Philosophy", "rating": 4.3, "desc": "Strategic political treatise on power.", "trending": False},
        {"id": 14, "title": "A Brief History of Time", "author": "Stephen Hawking", "category": "Science", "type": "General", "rating": 4.7, "desc": "Explaining the universe for general readers.", "trending": True},
        {"id": 15, "title": "Beyond Good and Evil", "author": "Friedrich Nietzsche", "category": "Philosophy", "type": "Philosophy", "rating": 4.4, "desc": "Critique of traditional morality.", "trending": False},
        {"id": 16, "title": "The Arthashastra", "author": "Chanakya", "category": "Polity", "type": "Strategy", "rating": 4.8, "desc": "Ancient Indian treatise on statecraft and economic policy.", "trending": True},
        {"id": 17, "title": "Ethics, Integrity and Aptitude", "author": "Lexicon", "category": "Ethics", "type": "Textbook", "rating": 4.7, "desc": "Comprehensive guide for GS-4 UPSC paper.", "trending": True},
        {"id": 18, "title": "Man's Search for Meaning", "author": "Viktor Frankl", "category": "Philosophy", "type": "General", "rating": 4.9, "desc": "Survival in Nazi concentration camps and finding purpose.", "trending": True},
        {"id": 19, "title": "The Social Contract", "author": "Jean-Jacques Rousseau", "category": "Philosophy", "type": "Philosophy", "rating": 4.5, "desc": "Foundational text for democratic theory.", "trending": False},
        {"id": 20, "title": "On Liberty", "author": "John Stuart Mill", "category": "Polity", "type": "Philosophy", "rating": 4.6, "desc": "Classic defense of individual freedom.", "trending": False},
    ]

    @staticmethod
    def get_catalog(category: str = None) -> List[Dict]:
        if category:
            return [b for b in LibraryService.BOOKS_DB if b["category"].lower() == category.lower()]
        return LibraryService.BOOKS_DB

    @staticmethod
    def search_library(query: str) -> List[Dict]:
        q = query.lower()
        return [b for b in LibraryService.BOOKS_DB if q in b["title"].lower() or q in b["author"].lower()]

library_service = LibraryService()
