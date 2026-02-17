"""
Token Pydantic schemas for JWT authentication.
"""
from pydantic import BaseModel
from typing import Optional


class Token(BaseModel):
    """Schema for access token response."""
    access_token: str
    token_type: str


class TokenData(BaseModel):
    """Schema for decoded token data."""
    user_id: Optional[int] = None
