from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.websocket_manager import manager

router = APIRouter(prefix="/api/ws", tags=["Realtime Sockets"])

@router.websocket("/chat/{group_id}/{user_name}")
async def websocket_chat_endpoint(websocket: WebSocket, group_id: str, user_name: str):
    """
    Real-time Collaboration & Debate Platform Endpoint.
    Utilitzes true TCP sockets, bypassing REST latency completely.
    """
    await manager.connect(websocket, group_id)
    
    # Broadcast entry marker
    await manager.broadcast_to_group(f"{user_name} has entered the Virtual Classroom.", group_id, "System")
    
    try:
        while True:
            # Awaits data without blocking other async APIs
            data = await websocket.receive_text()
            
            # Broadcast real-time debate payload immediately
            await manager.broadcast_to_group(data, group_id, user_name)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket, group_id)
        await manager.broadcast_to_group(f"{user_name} abruptly disconnected.", group_id, "System")
