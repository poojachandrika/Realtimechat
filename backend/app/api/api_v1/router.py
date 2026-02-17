"""
Main API v1 router that combines all endpoint routers.
"""
from fastapi import APIRouter
from app.api.api_v1.endpoints import auth, chat

api_router = APIRouter()

# Include authentication routes
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])

# Include chat routes
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
