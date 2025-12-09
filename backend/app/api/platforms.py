"""
Multi-platform trading API endpoints
"""
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.mt4_server import MT4Server
from app.services.ctrader_client import CTraderManager, CTraderConfig
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("/mt4/status")
async def get_mt4_status(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get MT4 server status"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get MT4 server from app state
    from app.main import app
    mt4_server: MT4Server = app.state.mt4_server
    
    return {
        "running": mt4_server.is_running,
        "host": mt4_server.host,
        "ports": mt4_server.ports,
        "connected_clients": len(mt4_server.clients),
        "connected_accounts": mt4_server.get_connected_accounts()
    }

@router.post("/mt4/send-signal")
async def send_mt4_signal(
    signal_data: Dict[str, Any],
    account_number: str = None,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Send signal to MT4"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    from app.main import app
    mt4_server: MT4Server = app.state.mt4_server
    
    if not mt4_server.is_running:
        raise HTTPException(status_code=400, detail="MT4 server not running")
    
    success = False
    if account_number:
        success = mt4_server.send_signal_to_account(signal_data, account_number)
    else:
        success = mt4_server.send_signal(signal_data)
    
    return {
        "success": success,
        "message": "Signal sent to MT4" if success else "Failed to send signal to MT4"
    }

@router.post("/ctrader/connect")
async def connect_ctrader(
    credentials_data: Dict[str, Any],
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Connect to cTrader"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Validate credentials
    client_id = credentials_data.get("client_id")
    client_secret = credentials_data.get("client_secret")
    demo = credentials_data.get("demo", True)
    
    if not CTraderConfig.validate_credentials(client_id, client_secret):
        raise HTTPException(status_code=400, detail="Invalid cTrader credentials")
    
    # Create and connect client
    from app.main import app
    ctrader_manager: CTraderManager = app.state.ctrader_manager
    
    client_name = f"ctrader_{user_id}"
    
    client = CTraderClient(
        client_id=client_id,
        client_secret=client_secret,
        demo=demo
    )
    
    success = await ctrader_manager.add_client(client_name, client)
    
    return {
        "success": success,
        "client_name": client_name,
        "demo": demo,
        "message": "Connected to cTrader" if success else "Failed to connect to cTrader"
    }

@router.post("/ctrader/send-signal")
async def send_ctrader_signal(
    signal_data: Dict[str, Any],
    client_name: str = None,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Send signal to cTrader"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    from app.main import app
    ctrader_manager: CTraderManager = app.state.ctrader_manager
    
    if client_name:
        # Send to specific client
        if client_name not in ctrader_manager.clients:
            raise HTTPException(status_code=404, detail="cTrader client not found")
        
        client = ctrader_manager.clients[client_name]
        try:
            result = await client.send_signal(signal_data)
            return {
                "success": True,
                "client": client_name,
                "data": result
            }
        except Exception as e:
            return {
                "success": False,
                "client": client_name,
                "error": str(e)
            }
    else:
        # Send to all clients
        results = await ctrader_manager.send_signal_to_all(signal_data)
        return results

@router.get("/supported-platforms")
async def get_supported_platforms(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get list of supported trading platforms"""
    return {
        "platforms": [
            {
                "name": "MT5",
                "type": "socket",
                "port": 8899,
                "status": "active",
                "features": ["real-time", "ea_compatible", "windows"]
            },
            {
                "name": "MT4",
                "type": "socket",
                "port": 8887,
                "status": "active",
                "features": ["real-time", "ea_compatible", "windows", "legacy"]
            },
            {
                "name": "cTrader",
                "type": "websocket",
                "port": "wss",
                "status": "active",
                "features": ["real-time", "api", "mobile", "cross_platform"]
            }
        ]
    }