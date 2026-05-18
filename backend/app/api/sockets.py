from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List

router = APIRouter(prefix="/api/sockets", tags=["Real-time Infrastructure"])

class ConnectionManager:
    """Manages active WebSocket nodes for real-time intelligence broadcasts."""
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """Diamond Real-time Node: Core WebSocket handler for live updates."""
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # In production, we parse this for live debate updates
            await manager.broadcast(f"Node Update: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)
