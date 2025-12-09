"""
System monitoring and management API endpoints
"""
import psutil
import platform
from datetime import datetime, timedelta
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import User, Signal
from app.core.telegram_client import TelegramClientManager
from app.services.mt5_server import MT5Server
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

telegram_manager = TelegramClientManager()
mt5_server = MT5Server()

@router.get("/status")
async def get_system_status(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get system status"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get system info
    system_info = {
        "platform": platform.system(),
        "platform_version": platform.version(),
        "python_version": platform.python_version(),
        "cpu_usage": psutil.cpu_percent(),
        "memory_usage": psutil.virtual_memory().percent,
        "disk_usage": psutil.disk_usage('/').percent,
        "uptime": str(timedelta(seconds=psutil.boot_time()))
    }
    
    # Get application status
    app_status = {
        "telegram": {
            "connected": telegram_manager.is_connected,
            "monitoring": telegram_manager.monitoring_status == "running",
            "channels": len(telegram_manager.monitored_channels)
        },
        "mt5": {
            "running": mt5_server.is_running,
            "connections": len(mt5_server.clients),
            "last_signal": mt5_server.last_signal_time.isoformat() if hasattr(mt5_server, 'last_signal_time') else None
        },
        "database": {
            "connected": True,  # Simple check
            "total_signals": db.query(Signal).filter(Signal.user_id == user_id).count(),
            "pending_signals": db.query(Signal).filter(
                Signal.user_id == user_id,
                Signal.status == 'pending'
            ).count()
        }
    }
    
    # Get recent activity
    recent_signals = db.query(Signal).filter(
        Signal.user_id == user_id
    ).order_by(Signal.created_at.desc()).limit(5).all()
    
    recent_activity = [
        {
            "type": "signal",
            "symbol": s.symbol,
            "action": s.action,
            "status": s.status,
            "time": s.created_at.isoformat(),
            "confidence": s.confidence
        }
        for s in recent_signals
    ]
    
    return {
        "system": system_info,
        "application": app_status,
        "recentActivity": recent_activity,
        "timestamp": datetime.utcnow().isoformat()
    }

@router.post("/telegram/restart")
async def restart_telegram_client(
    background_tasks: BackgroundTasks,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Restart Telegram client"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Stop current monitoring
    telegram_manager.stop_monitoring()
    
    # Restart in background
    background_tasks.add_task(telegram_manager.start_monitoring, db)
    
    return {
        "message": "Telegram client restart initiated",
        "status": "restarting"
    }

@router.post("/mt5/restart")
async def restart_mt5_server(
    port: int = 8899,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Restart MT5 server"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Stop current server
    mt5_server.stop()
    
    # Start with new port
    mt5_server.port = port
    success = mt5_server.start()
    
    return {
        "message": "MT5 server restarted" if success else "Failed to restart MT5 server",
        "status": "running" if success else "stopped",
        "port": port
    }

@router.get("/logs")
async def get_system_logs(
    lines: int = 100,
    log_type: str = "application",  # application, telegram, mt5, error
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get system logs"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Mock logs - in production, read from log files
    mock_logs = [
        f"{datetime.utcnow().isoformat()} - INFO - System check completed",
        f"{datetime.utcnow().isoformat()} - INFO - Telegram client connected",
        f"{datetime.utcnow().isoformat()} - INFO - MT5 server started on port 8899",
        f"{datetime.utcnow().isoformat()} - INFO - Signal detected: EURUSD BUY @ 1.0850",
        f"{datetime.utcnow().isoformat()} - INFO - Signal sent to MT5"
    ]
    
    if log_type == "error":
        mock_logs = [
            f"{datetime.utcnow().isoformat()} - ERROR - Failed to connect to Telegram",
            f"{datetime.utcnow().isoformat()} - WARNING - MT5 connection lost",
            f"{datetime.utcnow().isoformat()} - ERROR - Database connection timeout"
        ]
    
    return {
        "logType": log_type,
        "lines": lines,
        "logs": mock_logs[:lines],
        "totalLines": len(mock_logs)
    }

@router.post("/backup")
async def create_backup(
    backup_type: str = "database",  # database, configuration, all
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Create system backup"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Mock backup - in production, create actual backup files
    backup_id = f"backup_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
    
    return {
        "message": f"{backup_type} backup created successfully",
        "backupId": backup_id,
        "backupType": backup_type,
        "timestamp": datetime.utcnow().isoformat(),
        "size": "15.2 MB",  # Mock
        "downloadUrl": f"/api/backup/download/{backup_id}.zip"
    }

@router.get("/performance")
async def get_performance_metrics(
    time_range: str = "1h",  # 1h, 6h, 24h, 7d
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get performance metrics"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Mock performance data
    time_points = 60 if time_range == "1h" else 144 if time_range == "6h" else 288 if time_range == "24h" else 168
    
    cpu_data = []
    memory_data = []
    signal_data = []
    
    base_time = datetime.utcnow()
    for i in range(time_points):
        time_point = base_time - timedelta(minutes=i*10)
        cpu_data.append({
            "time": time_point.isoformat(),
            "value": 20 + (i % 20)  # Fluctuating between 20-40%
        })
        memory_data.append({
            "time": time_point.isoformat(),
            "value": 40 + (i % 15)  # Fluctuating between 40-55%
        })
        signal_data.append({
            "time": time_point.isoformat(),
            "value": i % 5  # 0-4 signals per interval
        })
    
    return {
        "timeRange": time_range,
        "cpuUsage": list(reversed(cpu_data)),
        "memoryUsage": list(reversed(memory_data)),
        "signalRate": list(reversed(signal_data)),
        "current": {
            "cpu": psutil.cpu_percent(),
            "memory": psutil.virtual_memory().percent,
            "disk": psutil.disk_usage('/').percent,
            "uptime": str(timedelta(seconds=psutil.boot_time()))
        }
    }

@router.post("/maintenance/cleanup")
async def run_maintenance_cleanup(
    days_to_keep: int = 30,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Run maintenance cleanup"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Calculate cutoff date
    cutoff_date = datetime.utcnow() - timedelta(days=days_to_keep)
    
    # Get stats before cleanup
    total_before = db.query(Signal).filter(Signal.user_id == user_id).count()
    old_signals = db.query(Signal).filter(
        Signal.user_id == user_id,
        Signal.created_at < cutoff_date,
        Signal.status != 'pending'  # Don't delete pending signals
    ).count()
    
    # Mock cleanup - in production, actually delete
    # db.query(Signal).filter(
    #     Signal.user_id == user_id,
    #     Signal.created_at < cutoff_date,
    #     Signal.status != 'pending'
    # ).delete()
    # db.commit()
    
    return {
        "message": f"Maintenance cleanup completed (simulation)",
        "cleanedSignals": old_signals,
        "totalBefore": total_before,
        "totalAfter": total_before - old_signals,
        "cutoffDate": cutoff_date.isoformat(),
        "spaceFreed": f"{old_signals * 0.5:.2f} KB"  # Mock
    }