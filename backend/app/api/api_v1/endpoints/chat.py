"""
Chat endpoints for message history and user listing.
"""
from typing import List
import os
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, and_
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.message import Message
from app.schemas.message import MessageResponse
from app.schemas.user import UserResponse

from fastapi.responses import JSONResponse

router = APIRouter()


@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get list of all users (excluding current user).
    Used to display available users to chat with.
    """
    result = await db.execute(
        select(User).where(User.id != current_user.id).order_by(User.username)
    )
    users = result.scalars().all()
    return users


@router.get("/messages/{other_user_id}", response_model=List[MessageResponse])
async def get_message_history(
    other_user_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get message history between current user and another user.
    Returns messages in chronological order.
    
    - **other_user_id**: ID of the other user in the conversation
    """
    # Verify other user exists
    result = await db.execute(select(User).where(User.id == other_user_id))
    other_user = result.scalar_one_or_none()
    
    if not other_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Get messages between the two users
    result = await db.execute(
        select(Message).where(
            or_(
                and_(Message.sender_id == current_user.id, Message.recipient_id == other_user_id),
                and_(Message.sender_id == other_user_id, Message.recipient_id == current_user.id)
            )
        ).order_by(Message.timestamp)
    )
    messages = result.scalars().all()
    
    return messages



@router.post("/upload")
async def upload_attachment(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """
    Upload a file/image and return a public URL.
    Saves files under `uploads/` and returns the relative path.
    """
    # Ensure uploads dir
    upload_dir = os.path.join(os.getcwd(), "uploads")
    os.makedirs(upload_dir, exist_ok=True)

    # Create a unique filename
    ext = os.path.splitext(file.filename)[1]
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(upload_dir, unique_name)

    # Save file
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # Build URL (served under /uploads)
    url = f"/uploads/{unique_name}"

    return JSONResponse({
        "url": url,
        "name": file.filename,
        "type": file.content_type,
        "size": len(content)
    })
