"""
WebSocket Connection Manager for real-time chat.
Handles WebSocket connections, message broadcasting, and user status.
"""
from typing import Dict, List
from fastapi import WebSocket, WebSocketDisconnect
from datetime import datetime
import json


class ConnectionManager:
    """
    Manages WebSocket connections for real-time chat.
    
    Stores active connections mapped by user_id and provides methods
    for sending messages, broadcasting, and managing user status.
    """
    
    def __init__(self):
        # Dictionary mapping user_id to WebSocket connection
        self.active_connections: Dict[int, WebSocket] = {}
    
    async def connect(self, websocket: WebSocket, user_id: int):
        """
        Accept and store a new WebSocket connection.
        
        Args:
            websocket: WebSocket connection object
            user_id: ID of the user connecting
        """
        await websocket.accept()
        self.active_connections[user_id] = websocket
        
        # Broadcast user online status to all connected users
        await self.broadcast_user_status(user_id, "online")
    
    def disconnect(self, user_id: int):
        """
        Remove a WebSocket connection.
        
        Args:
            user_id: ID of the user disconnecting
        """
        if user_id in self.active_connections:
            del self.active_connections[user_id]
    
    async def send_personal_message(self, message: dict, user_id: int):
        """
        Send a message to a specific user.
        
        Args:
            message: Message data as dictionary
            user_id: ID of the recipient user
        """
        if user_id in self.active_connections:
            websocket = self.active_connections[user_id]
            await websocket.send_json(message)
    
    async def broadcast_user_status(self, user_id: int, status: str):
        """
        Broadcast user online/offline status to all connected users.
        
        Args:
            user_id: ID of the user whose status changed
            status: "online" or "offline"
        """
        status_message = {
            "type": "user_status",
            "user_id": user_id,
            "status": status,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Send to all connected users except the user themselves
        for uid, websocket in self.active_connections.items():
            if uid != user_id:
                await websocket.send_json(status_message)
    
    async def broadcast_typing_indicator(self, user_id: int, recipient_id: int, is_typing: bool):
        """
        Send typing indicator to a specific user.
        
        Args:
            user_id: ID of the user who is typing
            recipient_id: ID of the user who should see the indicator
            is_typing: True if user is typing, False if stopped
        """
        if recipient_id in self.active_connections:
            typing_message = {
                "type": "typing_indicator",
                "user_id": user_id,
                "is_typing": is_typing,
                "timestamp": datetime.utcnow().isoformat()
            }
            await self.send_personal_message(typing_message, recipient_id)
    
    def get_online_users(self) -> List[int]:
        """
        Get list of currently online user IDs.
        
        Returns:
            List of user IDs currently connected
        """
        return list(self.active_connections.keys())


# Global connection manager instance
manager = ConnectionManager()
