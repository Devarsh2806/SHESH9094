from fastapi import WebSocket
from typing import Dict, List

class ConnectionManager:
    """Manages real-time concurrent WebSocket instances mapped to localized study groups."""
    def __init__(self):
        # Dictionary mapping group_id to their active web socket channels
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, group_id: str):
        await websocket.accept()
        if group_id not in self.active_connections:
            self.active_connections[group_id] = []
        self.active_connections[group_id].append(websocket)

    def disconnect(self, websocket: WebSocket, group_id: str):
        if group_id in self.active_connections:
            self.active_connections[group_id].remove(websocket)
            if len(self.active_connections[group_id]) == 0:
                del self.active_connections[group_id]

    async def broadcast_to_group(self, message: str, group_id: str, sender_id: str):
        """Pushes extreme low-latency payloads to all users connected to a specific Virtual Classroom."""
        if group_id in self.active_connections:
            for connection in self.active_connections[group_id]:
                await connection.send_json({"sender": sender_id, "message": message})

# Instantiate a global manager node
manager = ConnectionManager()
