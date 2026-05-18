import logging
from typing import Dict, List, Set, Any
from fastapi import WebSocket, WebSocketDisconnect

logger = logging.getLogger("SHESH9094_SENTINEL")

class ConnectionManager:
    """
    Sovereign Live-Feed Sentinel: Manages real-time intelligence nodes.
    Tracks active researcher connections and broadcasts breaking geochemical/geopolitical alerts.
    """
    def __init__(self):
        # active_connections tracks {user_id: [websocket1, websocket2]}
        self.active_connections: Dict[int, List[WebSocket]] = {}
        # global_registry tracks all active sockets for fast broadcasts
        self.global_registry: Set[WebSocket] = set()

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        self.global_registry.add(websocket)
        logger.info(f"Node Connected: Identity {user_id} established. Active Sockets: {len(self.global_registry)}")

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        
        if websocket in self.global_registry:
            self.global_registry.remove(websocket)
        logger.info(f"Node Severed: Identity {user_id} offline. Residual Sockets: {len(self.global_registry)}")

    async def send_personal_message(self, message: Any, websocket: WebSocket):
        await websocket.send_json(message)

    async def notify_user(self, user_id: int, message: Any):
        """Dispatches a directed intelligence artifact to a specific researcher node."""
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_json(message)
                except Exception as e:
                    logger.error(f"Handshake Fault: Failed to notify Node {user_id} - {str(e)}")

    async def broadcast_breaking(self, alert_type: str, data: Any):
        """Global Pulse: Disseminates breaking Geopolitical/Geochemical artifacts to all active nodes."""
        payload = {
            "type": "BREAKING_INTEL",
            "alert": alert_type,
            "data": data,
            "timestamp": "now" # In real usage, use isoformat
        }
        for connection in list(self.global_registry):
            try:
                await connection.send_json(payload)
            except Exception:
                # Connection likely stale
                pass

manager = ConnectionManager()
