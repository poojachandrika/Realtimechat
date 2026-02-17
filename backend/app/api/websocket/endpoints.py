"""
WebSocket endpoints for real-time chat communication.
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime
from app.api.websocket.manager import manager
from app.core.database import AsyncSessionLocal
from app.core.security import decode_access_token
from app.models.user import User
from app.models.message import Message

router = APIRouter()


async def get_user_from_token(token: str) -> User:
    """
    Authenticate user from WebSocket token.
    
    Args:
        token: JWT token
        
    Returns:
        User object if valid
        
    Raises:
        Exception if token invalid
    """
    payload = decode_access_token(token)
    if not payload:
        raise Exception("Invalid token")
    
    user_id = payload.get("sub")
    if not user_id:
        raise Exception("Invalid token payload")
    
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not user:
            raise Exception("User not found")
        
        return user


@router.websocket("/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...)
):
    """
    WebSocket endpoint for real-time chat.
    
    Client connects with JWT token as query parameter: ws://localhost:8000/ws?token=<jwt_token>
    
    Message format (client to server):
    {
        "type": "message" | "typing",
        "recipient_id": int,
        "content": str (for message type),
        "is_typing": bool (for typing type)
    }
    
    Message format (server to client):
    {
        "type": "message" | "typing_indicator" | "user_status",
        "user_id": int,
        "content": str (for message),
        "timestamp": str,
        ...
    }
    """
    try:
        # Authenticate user
        user = await get_user_from_token(token)
        
        # Connect user
        await manager.connect(websocket, user.id)
        
        try:
            while True:
                # Receive message from client
                data = await websocket.receive_json()
                message_type = data.get("type")
                
                if message_type == "message":
                    # Handle chat message with optional attachment
                    recipient_id = data.get("recipient_id")
                    content = data.get("content")
                    attachment = data.get("attachment")  # optional dict with url/type/name/size

                    if not recipient_id:
                        continue

                    # Save message to database
                    async with AsyncSessionLocal() as db:
                        new_message = Message(
                            sender_id=user.id,
                            recipient_id=recipient_id,
                            content=content or "",
                            attachment_url=attachment.get("url") if attachment else None,
                            attachment_type=attachment.get("type") if attachment else None,
                            attachment_name=attachment.get("name") if attachment else None,
                            attachment_size=attachment.get("size") if attachment else None,
                        )
                        db.add(new_message)
                        await db.commit()
                        await db.refresh(new_message)

                        # Prepare message payload
                        message_payload = {
                            "type": "message",
                            "id": new_message.id,
                            "sender_id": user.id,
                            "recipient_id": recipient_id,
                            "content": new_message.content,
                            "attachment": {
                                "url": new_message.attachment_url,
                                "type": new_message.attachment_type,
                                "name": new_message.attachment_name,
                                "size": new_message.attachment_size,
                            } if new_message.attachment_url else None,
                            "timestamp": new_message.timestamp.isoformat(),
                            "is_read": False
                        }

                        # Send to recipient if online
                        await manager.send_personal_message(message_payload, recipient_id)

                        # Send confirmation back to sender
                        await manager.send_personal_message(message_payload, user.id)
                
                elif message_type == "typing":
                    # Handle typing indicator
                    recipient_id = data.get("recipient_id")
                    is_typing = data.get("is_typing", False)
                    
                    if recipient_id:
                        await manager.broadcast_typing_indicator(user.id, recipient_id, is_typing)
        
        except WebSocketDisconnect:
            # Handle disconnect
            manager.disconnect(user.id)
            await manager.broadcast_user_status(user.id, "offline")
    
    except Exception as e:
        # Authentication or other error
        await websocket.close(code=1008, reason=str(e))
