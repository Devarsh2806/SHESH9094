import json
import logging
from collections import defaultdict
from typing import Dict, List

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

logger = logging.getLogger("shesh9094.sockets")

# ── Broadcast hub (personal feed / node updates) ─────────────────────────────
broadcast_router = APIRouter(prefix="/sockets", tags=["Real-time Infrastructure"])


class ConnectionManager:
    """Manages active WebSocket nodes for real-time intelligence broadcasts."""

    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in list(self.active_connections):
            try:
                await connection.send_text(message)
            except Exception:
                self.disconnect(connection)


manager = ConnectionManager()


@broadcast_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """Diamond Real-time Node: Core WebSocket handler for live updates."""
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast(f"Node Update: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)


# ── Study group chat (in-memory per room) ────────────────────────────────────
chat_router = APIRouter(prefix="/ws", tags=["Real-time Infrastructure"])
_chat_rooms: Dict[str, List[WebSocket]] = defaultdict(list)


@chat_router.websocket("/chat/{room_id}/{user_name}")
async def study_group_chat(websocket: WebSocket, room_id: str, user_name: str):
    """Virtual classroom chat — matches frontend StudyGroups.tsx URL."""
    await websocket.accept()
    room = _chat_rooms[room_id]
    room.append(websocket)
    join_msg = json.dumps({"sender": "System", "message": f"{user_name} joined the hall."})
    try:
        for conn in list(room):
            try:
                await conn.send_text(join_msg)
            except Exception:
                pass
        while True:
            text = await websocket.receive_text()
            payload = json.dumps({"sender": user_name, "message": text})
            for conn in list(room):
                try:
                    await conn.send_text(payload)
                except Exception:
                    pass
    except WebSocketDisconnect:
        logger.info("chat disconnect room=%s user=%s", room_id, user_name)
    finally:
        if websocket in room:
            room.remove(websocket)
