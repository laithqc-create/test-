from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.database.models import Channel, User
from app.api.dependencies import get_current_user

router = APIRouter()

@router.get("/", response_model=List[dict])
async def get_channels(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all channels for the current user"""
    channels = db.query(Channel).filter(Channel.user_id == current_user.id).all()
    return channels

@router.post("/", response_model=dict)
async def create_channel(
    channel_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new channel"""
    channel = Channel(
        user_id=current_user.id,
        telegram_id=channel_data.get("telegram_id"),
        name=channel_data.get("name"),
        username=channel_data.get("username"),
        is_group=channel_data.get("is_group", False)
    )
    db.add(channel)
    db.commit()
    db.refresh(channel)
    return channel

@router.get("/{channel_id}", response_model=dict)
async def get_channel(
    channel_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific channel"""
    channel = db.query(Channel).filter(
        Channel.id == channel_id,
        Channel.user_id == current_user.id
    ).first()
    
    if not channel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Channel not found"
        )
    
    return channel

@router.put("/{channel_id}", response_model=dict)
async def update_channel(
    channel_id: int,
    channel_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a channel"""
    channel = db.query(Channel).filter(
        Channel.id == channel_id,
        Channel.user_id == current_user.id
    ).first()
    
    if not channel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Channel not found"
        )
    
    # Update fields
    for key, value in channel_data.items():
        if hasattr(channel, key):
            setattr(channel, key, value)
    
    db.commit()
    db.refresh(channel)
    return channel

@router.delete("/{channel_id}")
async def delete_channel(
    channel_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a channel"""
    channel = db.query(Channel).filter(
        Channel.id == channel_id,
        Channel.user_id == current_user.id
    ).first()
    
    if not channel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Channel not found"
        )
    
    db.delete(channel)
    db.commit()
    
    return {"message": "Channel deleted successfully"}