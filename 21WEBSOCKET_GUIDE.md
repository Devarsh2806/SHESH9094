# SHESH9094 — WEBSOCKET GUIDE
## Real-Time Architecture — Implementation Reference
## Agent: Read Before Touching Any Real-Time Feature

---

## ARCHITECTURE OVERVIEW

```
Client (React) ──WSS──► Nginx ──►  FastAPI WebSocket handler
                                         │
                                    Redis Pub/Sub  ◄── Celery Workers
                                         │               (publish events)
                               All connected FastAPI
                               instances receive msg
                               → forward to their clients
```

One WebSocket connection per user. All subscriptions multiplexed on that connection.
Never create multiple WebSocket connections for different features.

---

## BACKEND IMPLEMENTATION

### WebSocket Manager (backend/app/websocket/manager.py)
```python
"""
WebSocket connection manager with Redis Pub/Sub broadcast.
Handles: connection lifecycle, subscription management, broadcasting.
"""
from __future__ import annotations
import asyncio
import json
from typing import Any
import redis.asyncio as aioredis
from fastapi import WebSocket
from loguru import logger
from app.config import settings

# Redis DB 2 is exclusively for Pub/Sub
pubsub_redis = aioredis.from_url(
    settings.REDIS_URL.replace("/0", "/2"),
    decode_responses=True,
)

class WebSocketManager:
    """Manages all active WebSocket connections."""

    def __init__(self):
        # user_id → WebSocket connection
        self._connections: dict[str, WebSocket] = {}
        # user_id → set of subscribed channels
        self._subscriptions: dict[str, set[str]] = {}

    async def connect(self, user_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[user_id] = websocket
        self._subscriptions[user_id] = {"breaking_news"}   # default subscription
        logger.info("WebSocket connected: user={}", user_id)

    async def disconnect(self, user_id: str) -> None:
        self._connections.pop(user_id, None)
        self._subscriptions.pop(user_id, None)
        logger.info("WebSocket disconnected: user={}", user_id)

    async def subscribe(self, user_id: str, channel: str) -> None:
        if user_id in self._subscriptions:
            self._subscriptions[user_id].add(channel)

    async def unsubscribe(self, user_id: str, channel: str) -> None:
        if user_id in self._subscriptions:
            self._subscriptions[user_id].discard(channel)

    async def send_to_user(self, user_id: str, message: dict) -> None:
        ws = self._connections.get(user_id)
        if ws:
            try:
                await ws.send_json(message)
            except Exception as e:
                logger.warning("Failed to send to user {}: {}", user_id, e)
                await self.disconnect(user_id)

    async def broadcast_to_channel(self, channel: str, message: dict) -> None:
        """Send to all users subscribed to a channel."""
        for user_id, subs in list(self._subscriptions.items()):
            if channel in subs:
                await self.send_to_user(user_id, message)

    async def listen_pubsub(self) -> None:
        """Background task: listen to Redis Pub/Sub and forward to clients."""
        pubsub = pubsub_redis.pubsub()
        await pubsub.psubscribe(
            "breaking_news",
            "market_updates",
            "live_scores",
            "notifications:*",    # per-user: notifications:{user_id}
        )
        logger.info("WebSocket manager: listening to Redis Pub/Sub")
        async for raw_msg in pubsub.listen():
            if raw_msg["type"] not in ("message", "pmessage"):
                continue
            try:
                channel = raw_msg["channel"]
                data = json.loads(raw_msg["data"])
                if channel.startswith("notifications:"):
                    user_id = channel.split(":", 1)[1]
                    await self.send_to_user(user_id, data)
                else:
                    await self.broadcast_to_channel(channel, data)
            except Exception as e:
                logger.error("Pub/Sub message processing error: {}", e)

# Global singleton — imported by the router
manager = WebSocketManager()
```

### WebSocket Router (backend/app/websocket/router.py)
```python
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.websocket.manager import manager
from app.auth.utils import decode_jwt_token   # validates token, returns user_id
from loguru import logger
import asyncio
import json

router = APIRouter()

HEARTBEAT_INTERVAL = 25   # seconds — must be < proxy timeout (nginx: 60s)

@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(..., description="JWT access token from cookie"),
):
    # 1. Authenticate
    try:
        payload = decode_jwt_token(token)
        user_id = payload["sub"]
    except Exception:
        await websocket.close(code=4001, reason="Unauthorized")
        return

    # 2. Connect
    await manager.connect(user_id, websocket)

    # 3. Start heartbeat task
    async def heartbeat():
        while True:
            await asyncio.sleep(HEARTBEAT_INTERVAL)
            try:
                await websocket.send_json({"type": "ping"})
            except Exception:
                break

    heartbeat_task = asyncio.create_task(heartbeat())

    # 4. Handle incoming messages from client
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                msg = json.loads(raw)
                msg_type = msg.get("type")

                if msg_type == "pong":
                    pass   # heartbeat response — ignore

                elif msg_type == "subscribe":
                    channel = msg.get("channel", "")
                    allowed_channels = {
                        "market_updates", "live_scores",
                        "breaking_news", "notifications"
                    }
                    if channel in allowed_channels:
                        await manager.subscribe(user_id, channel)
                        await websocket.send_json({
                            "type": "subscribed", "channel": channel
                        })

                elif msg_type == "unsubscribe":
                    channel = msg.get("channel", "")
                    await manager.unsubscribe(user_id, channel)
                    await websocket.send_json({
                        "type": "unsubscribed", "channel": channel
                    })

            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "detail": "Invalid JSON"})

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected: user={}", user_id)
    except Exception as e:
        logger.error("WebSocket error for user {}: {}", user_id, e)
    finally:
        heartbeat_task.cancel()
        await manager.disconnect(user_id)
```

### Publishing Events from Celery Workers
```python
# backend/workers/publishers.py
import json
import redis
from app.config import settings

# Synchronous Redis client for Celery tasks (Celery is not async)
sync_redis = redis.from_url(
    settings.REDIS_URL.replace("/0", "/2"),
    decode_responses=True,
)

def publish_breaking_news(article_id: str, headline: str, journalism_type: str) -> None:
    """Called by process_article_pipeline when a breaking news article is processed."""
    sync_redis.publish("breaking_news", json.dumps({
        "type": "breaking_news",
        "data": {
            "article_id": article_id,
            "headline": headline,
            "journalism_type": journalism_type,
        }
    }))

def publish_market_update(symbol: str, price: float, change_pct: float) -> None:
    """Called by fetch_market_data task every 60 seconds."""
    sync_redis.publish("market_updates", json.dumps({
        "type": "market_update",
        "data": {"symbol": symbol, "price": price, "change_pct": change_pct}
    }))

def publish_live_score(match_id: str, score_text: str, sport: str) -> None:
    """Called by fetch_sports_scores task for active matches."""
    sync_redis.publish("live_scores", json.dumps({
        "type": "live_score",
        "data": {"match_id": match_id, "score": score_text, "sport": sport}
    }))

def publish_user_notification(user_id: str, notification_type: str, data: dict) -> None:
    """Called for per-user notifications (new follower, badge unlock, etc.)."""
    sync_redis.publish(f"notifications:{user_id}", json.dumps({
        "type": "notification",
        "data": {"notification_type": notification_type, **data}
    }))
```

### Register in main.py
```python
# backend/app/main.py
from contextlib import asynccontextmanager
import asyncio
from app.websocket.manager import manager
from app.websocket.router import router as ws_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start Pub/Sub listener on app startup
    pubsub_task = asyncio.create_task(manager.listen_pubsub())
    yield
    # Clean shutdown
    pubsub_task.cancel()
    try:
        await pubsub_task
    except asyncio.CancelledError:
        pass

app = FastAPI(lifespan=lifespan)
app.include_router(ws_router)
```

---

## FRONTEND IMPLEMENTATION

### WebSocket Service (frontend/src/services/websocketService.ts)
```typescript
import { store } from '@/app/store'
import { uiSlice } from '@/features/ui/uiSlice'
import { newsApi } from '@/app/api/newsApi'

type MessageHandler = (data: unknown) => void

class WebSocketService {
  private ws: WebSocket | null = null
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private reconnectDelay = 1000       // start at 1s
  private readonly MAX_DELAY = 30000  // cap at 30s
  private handlers: Map<string, MessageHandler[]> = new Map()
  private isIntentionallyClosed = false

  connect(token: string): void {
    const wsUrl = `${import.meta.env.VITE_WS_BASE_URL}?token=${token}`
    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      this.reconnectDelay = 1000   // reset delay on successful connect
      store.dispatch(uiSlice.actions.setNetworkStatus('online'))
    }

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'ping') {
          this.ws?.send(JSON.stringify({ type: 'pong' }))
          return
        }
        const handlers = this.handlers.get(msg.type) ?? []
        handlers.forEach((h) => h(msg.data))
      } catch {
        console.warn('Invalid WebSocket message received')
      }
    }

    this.ws.onclose = (event) => {
      if (!this.isIntentionallyClosed) {
        this.scheduleReconnect(token)
      }
    }

    this.ws.onerror = () => {
      this.ws?.close()
    }
  }

  private scheduleReconnect(token: string): void {
    this.reconnectTimeout = setTimeout(() => {
      this.connect(token)
      this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, this.MAX_DELAY)
    }, this.reconnectDelay)
  }

  subscribe(channel: string): void {
    this.send({ type: 'subscribe', channel })
  }

  unsubscribe(channel: string): void {
    this.send({ type: 'unsubscribe', channel })
  }

  on(messageType: string, handler: MessageHandler): () => void {
    if (!this.handlers.has(messageType)) {
      this.handlers.set(messageType, [])
    }
    this.handlers.get(messageType)!.push(handler)
    // Returns cleanup function
    return () => {
      const arr = this.handlers.get(messageType) ?? []
      this.handlers.set(messageType, arr.filter((h) => h !== handler))
    }
  }

  private send(data: object): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  disconnect(): void {
    this.isIntentionallyClosed = true
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout)
    this.ws?.close()
  }
}

export const wsService = new WebSocketService()
```

### useWebSocket Hook
```typescript
// frontend/src/hooks/useWebSocket.ts
import { useEffect, useRef } from 'react'
import { wsService } from '@/services/websocketService'

export function useWebSocket<T>(
  messageType: string,
  handler: (data: T) => void,
  channels?: string[],
) {
  const handlerRef = useRef(handler)
  handlerRef.current = handler   // always use latest handler without re-subscribing

  useEffect(() => {
    // Subscribe to channels if specified
    channels?.forEach((ch) => wsService.subscribe(ch))

    // Register message handler
    const cleanup = wsService.on(messageType, (data) => {
      handlerRef.current(data as T)
    })

    return () => {
      cleanup()
      channels?.forEach((ch) => wsService.unsubscribe(ch))
    }
  }, [messageType, JSON.stringify(channels)])
}
```

### Usage in Components
```typescript
// Breaking news strip — automatically updates feed
function BreakingNewsStrip() {
  const [breakingArticles, setBreakingArticles] = useState<BreakingNews[]>([])

  useWebSocket<BreakingNewsData>(
    'breaking_news',
    (data) => {
      setBreakingArticles((prev) => [data, ...prev].slice(0, 5))
    },
  )

  return <HorizontalScrollStrip items={breakingArticles} />
}

// Market price ticker
function MarketTicker() {
  const dispatch = useAppDispatch()

  useWebSocket<MarketUpdateData>(
    'market_update',
    (data) => {
      // Update RTK Query cache with live price
      dispatch(
        marketsApi.util.updateQueryData('getMarketOverview', undefined, (draft) => {
          const index = draft.indices.find((i) => i.symbol === data.symbol)
          if (index) {
            index.price = data.price
            index.change_pct = data.change_pct
          }
        })
      )
    },
    ['market_updates'],   // subscribe to channel when component mounts
  )

  return <MarketIndexCards />
}

// Live cricket score
function LiveCricketScore({ matchId }: { matchId: string }) {
  const [score, setScore] = useState<string>('')

  useWebSocket<LiveScoreData>(
    'live_score',
    (data) => {
      if (data.match_id === matchId) setScore(data.score)
    },
    ['live_scores'],
  )

  return <ScoreDisplay score={score} />
}
```

### Initialize on Auth (frontend/src/app/App.tsx)
```typescript
function App() {
  const { user, isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated && user) {
      // Token is in httpOnly cookie — pass access token via query param
      // The token is available from the last login response in Redux state
      const token = store.getState().auth.accessToken
      wsService.connect(token)
    } else {
      wsService.disconnect()
    }
    return () => wsService.disconnect()
  }, [isAuthenticated])

  return <RouterProvider router={router} />
}
```

---

## MESSAGE TYPE REFERENCE

### Server → Client Messages

| Type | Channel | Payload | Triggered By |
|---|---|---|---|
| `breaking_news` | breaking_news | `{ article_id, headline, journalism_type }` | AI pipeline (Stage 4: breaking classification) |
| `market_update` | market_updates | `{ symbol, price, change, change_pct, volume }` | fetch_market_data task |
| `live_score` | live_scores | `{ match_id, sport, score, status, ball }` | fetch_sports_scores task |
| `notification` | notifications:{user_id} | `{ notification_type, from_user?, text, link }` | Various events |
| `ping` | any | `{}` | Server heartbeat every 25s |

### Client → Server Messages

| Type | Payload | Effect |
|---|---|---|
| `pong` | `{}` | Heartbeat response |
| `subscribe` | `{ channel: "market_updates" }` | Adds to user's subscription set |
| `unsubscribe` | `{ channel: "live_scores" }` | Removes from subscription set |

---

## RULES FOR WEBSOCKET (NEVER VIOLATE)

```
1. ONE connection per user — not per feature, not per page
2. NEVER poll for data that has a WebSocket channel
3. NEVER create a WebSocket outside wsService singleton
4. ALWAYS clean up: useEffect return → unsubscribe channels
5. NEVER store WebSocket messages in Redux — update RTK Query cache directly
6. ALWAYS handle reconnection — never assume connection is alive
7. Heartbeat timeout: if server doesn't receive pong within 5s after ping → close connection
8. Auth failure → close with code 4001 → client redirects to login
9. Do NOT send raw article text over WebSocket — send only article_id, client fetches full data via REST
```
