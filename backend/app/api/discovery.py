from fastapi import APIRouter, Depends, HTTPException
from app.api.deps import get_current_user
from typing import List
import logging

router = APIRouter(prefix="/discovery", tags=["news"])
logger = logging.getLogger("SHESH9094_Discovery")

from sqlalchemy.future import select
from sqlalchemy import func
from app.models.article import Article, Category
from app.core.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession

@router.get("/trends")
async def get_sovereign_trends(db: AsyncSession = Depends(get_db), current_user = Depends(get_current_user)):
    """
    Intelligence Discovery: Identifies emerging high-impact categories in the 2026 intelligence landscape.
    Calculates momentum based on artifact volume per category.
    """
    try:
        # Calculate momentum based on article count in each category
        # In a real app, we'd filter for the last 24 hours
        query = (
            select(Category.id, Category.name, func.count(Article.id).label("momentum"))
            .join(Category.articles_in_category)
            .group_by(Category.id)
            .order_by(func.count(Article.id).desc())
            .limit(5)
        )
        result = await db.execute(query)
        trends = [
            {"id": row[0], "topic": row[1], "momentum": row[2], "category": row[1]}
            for row in result.all()
        ]
        
        from datetime import datetime, timezone
        return {
            "status": "success",
            "trends": trends,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        logger.error(f"Discovery Failure: {e}")
        return {"status": "error", "message": str(e)}

@router.get("/categories")
async def get_all_categories(db: AsyncSession = Depends(get_db)):
    """Intelligence Matrix: Returns all categorized research nodes with artifact counts."""
    query = (
        select(Category.id, Category.name, func.count(Article.id).label("count"))
        .join(Category.articles_in_category, isouter=True)
        .group_by(Category.id)
    )
    result = await db.execute(query)
    return [
        {"id": str(row[0]), "name": row[1], "count": row[2], "desc": f"Primary intelligence node for {row[1]} research."}
        for row in result.all()
    ]

@router.get("/sources")
async def get_vetted_sources(db: AsyncSession = Depends(get_db)):
    """Node Directory: Returns a registry of vetted global intelligence sources from database."""
    try:
        from app.models.source import Source
        # Only query columns that exist on the Source model
        query = select(Source.id, Source.name, Source.url, Source.reputation_score)
        result = await db.execute(query)
        sources = [
            {
                "id": row[0],
                "name": row[1],
                "url": row[2],
                "reputation_score": row[3],
            }
            for row in result.all()
        ]
        return {"sources": sources, "total": len(sources)}
    except Exception as e:
        logger.error(f"Sources query failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve sources.")

@router.get("/matrix")
async def get_neural_matrix(db: AsyncSession = Depends(get_db)):
    """Neural Handshake: Returns a 3D relationship map of current intelligence nodes from database."""
    try:
        # Get real categories and their article counts
        query = (
            select(Category.id, Category.name, func.count(Article.id).label("article_count"))
            .join(Category.articles_in_category, isouter=True)
            .group_by(Category.id)
            .order_by(func.count(Article.id).desc())
            .limit(10)
        )
        result = await db.execute(query)
        
        nodes = []
        for row in result.all():
            nodes.append({
                "id": row[1],  # Category name
                "group": "Topic",
                "val": max(3, row[2] or 0)  # Use article count as value, minimum 3
            })
        
        # Generate realistic links based on category relationships
        links = []
        if len(nodes) > 1:
            # Create links between top categories
            for i in range(min(3, len(nodes) - 1)):
                links.append({
                    "source": nodes[i]["id"],
                    "target": nodes[i + 1]["id"],
                    "label": "Related"
                })
        
        return {
            "nodes": nodes,
            "links": links
        }
    except Exception as e:
        logger.error(f"Matrix generation failed: {e}")
        # Return fallback matrix
        return {
            "nodes": [
                {"id": "Politics", "group": "Topic", "val": 5},
                {"id": "Economy", "group": "Topic", "val": 4},
                {"id": "Technology", "group": "Topic", "val": 3},
            ],
            "links": [
                {"source": "Politics", "target": "Economy", "label": "Related"},
            ]
        }
