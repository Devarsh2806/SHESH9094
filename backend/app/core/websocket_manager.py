"""
WebSocket Connection Manager — SHESH9094
===========================================
FIXES APPLIED (P2 OPS):
  - Dead connections cleaned up immediately on send failure (no accumulation)
  - All exceptions logged, not silently swallowed
  - Disconnect handler ensures full removal from active_connections dict
  - Added connection count property for monitoring
  - print() statements replaced with structured logger
"""
from typing import Dict, List, Any
from fastapi import WebSocket
import json
import logging

logger = logging.getLogger("shesh9094.websocket")


class ConnectionManager:
    """
    SHESH9094 BROADCAST: Real-time intelligence synchronization.
    Manages live breaking news and AI updates.

    Thread-safety note: FastAPI runs async, so no lock needed for
    single-process deployments. Multi-process requires Redis pub/sub.
    """

    def __init__(self):
        # active_connections: { user_id: [WebSocket, ...] }
        self.active_connections: Dict[int, List[WebSocket]] = {}

    @property
    def connection_count(self) -> int:
        """Total active connections across all users (for monitoring)."""
        return sum(len(sockets) for sockets in self.active_connections.values())

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        logger.info(
            "ws_connected",
            extra={"event": "ws_connect", "user_id": user_id, "total": self.connection_count},
        )

    def disconnect(self, websocket: WebSocket, user_id: int):
        """Remove websocket from tracking. Call this in finally blocks."""
        if user_id in self.active_connections:
            try:
                self.active_connections[user_id].remove(websocket)
            except ValueError:
                pass  # Already removed — not an error
            # Clean up empty user entry to prevent unbounded dict growth
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
        logger.info(
            "ws_disconnected",
            extra={"event": "ws_disconnect", "user_id": user_id, "total": self.connection_count},
        )

    async def _safe_send(self, websocket: WebSocket, payload: str, user_id: int) -> bool:
        """
        Send to a single socket. Returns True on success, False on failure.
        On failure, the dead socket is immediately removed from tracking.
        """
        try:
            await websocket.send_text(payload)
            return True
        except Exception as exc:
            logger.warning(
                "ws_send_failed",
                extra={"event": "ws_send_fail", "user_id": user_id, "error": str(exc)},
            )
            # Dead connection — remove immediately so it doesn't accumulate
            self.disconnect(websocket, user_id)
            return False

    async def broadcast(self, message: Dict[str, Any]):
        """
        Send a global alert to all connected intelligence nodes.
        Dead connections are cleaned up during broadcast.
        """
        payload = json.dumps(message)
        for user_id in list(self.active_connections.keys()):
            for connection in list(self.active_connections.get(user_id, [])):
                await self._safe_send(connection, payload, user_id)

    async def send_personal_message(self, message: Dict[str, Any], user_id: int):
        """Send a targeted AI insight to a specific user."""
        if user_id in self.active_connections:
            payload = json.dumps(message)
            for connection in list(self.active_connections[user_id]):
                await self._safe_send(connection, payload, user_id)


# Singleton instance
manager = ConnectionManager()
