from fastapi import WebSocket
from typing import List, Dict

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, debate_id: int, websocket: WebSocket):
        await websocket.accept()
        if debate_id not in self.active_connections:
            self.active_connections[debate_id] = []
        self.active_connections[debate_id].append(websocket)

    def disconnect(self, debate_id: int, websocket: WebSocket):
        if debate_id in self.active_connections:
            if websocket in self.active_connections[debate_id]:
                self.active_connections[debate_id].remove(websocket)
            if not self.active_connections[debate_id]:
                del self.active_connections[debate_id]

    async def broadcast_to_debate(self, debate_id: int, message: dict):
        if debate_id in self.active_connections:
            failed_connections = []
            for connection in self.active_connections[debate_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    failed_connections.append(connection)
            for connection in failed_connections:
                self.disconnect(debate_id, connection)

manager = ConnectionManager()
