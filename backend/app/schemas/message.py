"""
Message Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class MessageBase(BaseModel):
    """Base message schema."""
    content: str
    recipient_id: Optional[int] = None


class MessageCreate(MessageBase):
    """Schema for creating a message."""
    pass


class MessageResponse(MessageBase):
    """Schema for message response."""
    id: int
    sender_id: int
    timestamp: datetime
    is_read: bool
    
    class Config:
        from_attributes = True
