from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Handle dropped/dead sockets safely without failing the whole broadcast loop
                pass

manager = ConnectionManager()

@router.websocket("/ws/command")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Maintain connection alive, process incoming heartbeats if needed
            data = await websocket.receive_text()
            await websocket.send_json({"status": "heartbeat_ack", "received": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)