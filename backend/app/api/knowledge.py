from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.core.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import json

router = APIRouter(prefix="/knowledge", tags=["knowledge"])

@router.get("/matrix")
async def get_knowledge_matrix(current_user = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Sovereign Neural Matrix: Dynamically aggregates research artifacts into a relational graph.
    """
    try:
        from app.models.article import Category
        cat_result = await db.execute(select(Category).limit(15))
        categories = cat_result.scalars().all()
        
        nodes = []
        links = []
        
        # Add Central 'System Node'
        nodes.append({"id": "Intelligence Matrix", "group": "System", "val": 30})
        
        # Build category clusters
        for cat in categories:
            nodes.append({"id": cat.name, "group": "Topic", "val": 15})
            links.append({"source": "Intelligence Matrix", "target": cat.name, "label": "Taxonomy"})
            
            # Add a 'Shadow Node' for each category to represent deeper intelligence
            shadow_id = f"Ref: {cat.name}"
            nodes.append({"id": shadow_id, "group": "Entity", "val": 8})
            links.append({"source": cat.name, "target": shadow_id, "label": "Correlated"})
            
        return {
            "nodes": nodes,
            "links": links
        }
    except Exception as e:
        return {"nodes": [], "links": [], "error": str(e)}
