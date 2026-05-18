from fastapi import APIRouter, Depends, Query
from typing import List, Dict
from app.services.library_service import library_service
from app.api import deps

router = APIRouter(prefix="/library", tags=["Library"])

@router.get("/catalog")
async def get_catalog(category: str = Query(None)) -> List[Dict]:
    """Get full library catalog, optionally filtered by category."""
    return library_service.get_catalog(category)

@router.get("/search")
async def search_library(q: str = Query(...)) -> List[Dict]:
    """Search for books, novels, and research papers."""
    return library_service.search_library(q)
