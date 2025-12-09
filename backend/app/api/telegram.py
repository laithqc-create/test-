"""
Telegram integration API endpoints
"""
import asyncio
import json
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.database import get_db
from app.database.models import User, TelegramSession
from app.core.telegram_client import TelegramClientManager
from app.schemas.models import (
    TelegramLoginRequest, TelegramVerifyRequest, TelegramSessionResponse
)

router = APIRouter()
security = HTTPBearer()
telegram_manager = TelegramClientManager()

@router.post("/initiate-login")
async def initiate_telegram_login(
    request: TelegramLoginRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db)
):
    """
    Initiate Telegram login process
    """
    token = credentials.credentials
    # Verify user authentication
    
    try:
        # Start Telegram client
        client = await telegram_manager.create_client()
        
        # Send code request
        result = await client.send_code_request(request.phone_number)
        
        # Store session data
        session = TelegramSession(
            user_id=1,  # Get from token
            phone_number=request.phone_number,
            phone_code_hash=result.phone_code_hash,
            session_data=json.dumps(await client.session.save())
        )
        db.add(session)
        db.commit()
        
        return {
            "sessionId": str(session.id),
            "message": "OTP sent to your Telegram account"
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Telegram login failed: {str(e)}"
        )

@router.post("/verify-otp")
async def verify_telegram_otp(
    request: TelegramVerifyRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db)
):
    """
    Verify Telegram OTP
    """
    token = credentials.credentials
    # Verify user authentication
    
    try:
        # Get session
        session = db.query(TelegramSession).filter(
            TelegramSession.id == request.session_id
        ).first()
        
        if not session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Session not found"
            )
        
        # Restore client
        client = await telegram_manager.restore_client(
            json.loads(session.session_data)
        )
        
        # Sign in with code
        await client.sign_in(
            phone=session.phone_number,
            code=request.otp_code,
            phone_code_hash=session.phone_code_hash
        )
        
        # Get user info
        me = await client.get_me()
        
        # Update session
        session.is_authenticated = True
        session.user_data = json.dumps({
            "id": me.id,
            "username": me.username,
            "first_name": me.first_name,
            "last_name": me.last_name,
            "phone": me.phone
        })
        db.commit()
        
        return {
            "success": True,
            "message": "Telegram account verified",
            "userData": {
                "phoneNumber": me.phone,
                "firstName": me.first_name,
                "lastName": me.last_name,
                "username": me.username,
                "userId": me.id
            }
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"OTP verification failed: {str(e)}"
        )

@router.get("/channels", response_model=Dict[str, Any])
async def get_telegram_channels(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db)
):
    """
    Get available Telegram channels
    """
    try:
        # Get authenticated Telegram session
        session = db.query(TelegramSession).filter(
            TelegramSession.user_id == 1,  # Get from token
            TelegramSession.is_authenticated == True
        ).first()
        
        if not session:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No authenticated Telegram session"
            )
        
        # Restore client
        client = await telegram_manager.restore_client(
            json.loads(session.session_data)
        )
        
        # Get channels
        channels = []
        async for dialog in client.iter_dialogs():
            if dialog.is_channel or dialog.is_group:
                channels.append({
                    "id": str(dialog.id),
                    "title": dialog.title,
                    "username": dialog.entity.username if hasattr(dialog.entity, 'username') else None,
                    "isGroup": dialog.is_group,
                    "memberCount": dialog.entity.participants_count if hasattr(dialog.entity, 'participants_count') else 0,
                    "photo": {
                        "smallFile": "placeholder",
                        "bigFile": "placeholder"
                    } if dialog.entity.photo else None
                })
        
        return {
            "channels": channels[:50],  # Limit to 50 channels
            "totalCount": len(channels)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load channels: {str(e)}"
        )

@router.post("/start-monitoring")
async def start_telegram_monitoring(
    background_tasks: BackgroundTasks,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db = Depends(get_db)
):
    """
    Start monitoring Telegram channels for signals
    """
    # Start monitoring in background
    background_tasks.add_task(telegram_manager.start_monitoring, db)
    
    return {
        "message": "Telegram monitoring started",
        "status": "active"
    }

@router.post("/stop-monitoring")
async def stop_telegram_monitoring(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Stop monitoring Telegram channels
    """
    telegram_manager.stop_monitoring()
    
    return {
        "message": "Telegram monitoring stopped",
        "status": "inactive"
    }

@router.get("/monitoring-status")
async def get_monitoring_status(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Get Telegram monitoring status
    """
    return {
        "status": telegram_manager.monitoring_status,
        "connected": telegram_manager.is_connected,
        "channelsCount": len(telegram_manager.monitored_channels)
    }