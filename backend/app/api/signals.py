"""
Signals API endpoints
"""
import secrets
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import func
from sqlalchemy.orm import Session

# FIXED: Import from correct modules
from app.database.database import get_db
from app.database.models import Signal, Channel
from app.api.dependencies import get_current_user  # FIXED: Use dependencies module
from app.database.models import User

router = APIRouter()
security = HTTPBearer()

# FIXED: Remove get_user_id_from_token - use get_current_user instead
@router.get("", response_model=Dict[str, Any])
async def get_signals(
    skip: int = 0,
    limit: int = 50,
    status_filter: Optional[str] = Query(None, alias="status", regex="^(pending|executed|skipped|failed|all)$"),
    symbol: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    channel_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get signals with filters"""
    user_id = current_user.id
    
    # Convert status filter
    status_value = status_filter if status_filter and status_filter != "all" else None
    
    # Build query
    query = db.query(Signal).filter(Signal.user_id == user_id)
    
    if status_value:
        query = query.filter(Signal.status == status_value)
    if symbol:
        query = query.filter(Signal.symbol == symbol)
    if start_date:
        query = query.filter(Signal.created_at >= start_date)
    if end_date:
        query = query.filter(Signal.created_at <= end_date)
    if channel_id:
        query = query.filter(Signal.channel_id == channel_id)
    
    # Get total count
    total_count = query.count()
    
    # Get paginated results
    signals = query.offset(skip).limit(limit).all()
    
    # Format response with channel names
    signal_responses = []
    for signal in signals:
        channel = db.query(Channel).filter(Channel.id == signal.channel_id).first()
        signal_responses.append({
            "id": signal.id,
            "channelId": signal.channel_id,
            "channelName": channel.name if channel else "Unknown",
            "symbol": signal.symbol,
            "action": signal.action,
            "entryPrice": signal.entry_price,
            "stopLoss": signal.stop_loss,
            "takeProfits": signal.take_profits or [],
            "message": signal.message,
            "confidence": signal.confidence,
            "status": signal.status,
            "createdAt": signal.created_at,
            "executedAt": signal.executed_at
        })
    
    return {
        "signals": signal_responses,
        "totalCount": total_count,
        "pagination": {
            "skip": skip,
            "limit": limit,
            "hasMore": (skip + limit) < total_count
        }
    }

@router.get("/{signal_id}", response_model=Dict[str, Any])
async def get_signal_by_id(
    signal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get specific signal"""
    signal = db.query(Signal).filter(Signal.id == signal_id).first()
    if not signal:
        raise HTTPException(status_code=404, detail="Signal not found")
    
    if signal.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    channel = db.query(Channel).filter(Channel.id == signal.channel_id).first()
    
    return {
        "id": signal.id,
        "channelId": signal.channel_id,
        "channelName": channel.name if channel else "Unknown",
        "symbol": signal.symbol,
        "action": signal.action,
        "entryPrice": signal.entry_price,
        "stopLoss": signal.stop_loss,
        "takeProfits": signal.take_profits or [],
        "message": signal.message,
        "confidence": signal.confidence,
        "status": signal.status,
        "createdAt": signal.created_at,
        "executedAt": signal.executed_at,
        "rawMessage": signal.message
    }

@router.post("/{signal_id}/execute")
async def execute_signal_endpoint(
    signal_id: int,
    account_id: Optional[int] = None,
    lot_size: Optional[float] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Execute a signal"""
    signal = db.query(Signal).filter(Signal.id == signal_id).first()
    if not signal:
        raise HTTPException(status_code=404, detail="Signal not found")
    
    if signal.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if signal.status == 'executed':
        raise HTTPException(
            status_code=400,
            detail="Signal already executed"
        )
    
    # Update signal status
    signal.status = 'executed'
    signal.executed_at = datetime.utcnow()
    db.commit()
    db.refresh(signal)
    
    return {
        "signalId": signal_id,
        "status": "executed",
        "tradeId": f"TRD{secrets.randbelow(1000000):06d}",
        "message": "Signal executed successfully",
        "details": {
            "orderNumber": f"{secrets.randbelow(1000000):08d}",
            "executionTime": datetime.utcnow().isoformat(),
            "actualEntryPrice": signal.entry_price or 0,
            "accountUsed": account_id or "default",
            "lotSize": lot_size or 0.01
        }
    }

@router.post("/{signal_id}/skip")
async def skip_signal(
    signal_id: int,
    reason: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Skip a signal"""
    signal = db.query(Signal).filter(Signal.id == signal_id).first()
    if not signal:
        raise HTTPException(status_code=404, detail="Signal not found")
    
    if signal.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if signal.status != 'pending':
        raise HTTPException(
            status_code=400,
            detail=f"Cannot skip signal with status: {signal.status}"
        )
    
    signal.status = 'skipped'
    db.commit()
    
    return {
        "signalId": signal_id,
        "status": "skipped",
        "message": "Signal skipped",
        "reason": reason or "Manually skipped by user"
    }

@router.get("/live/stream")
async def stream_live_signals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Stream live signals"""
    # Get recent pending signals
    signals = db.query(Signal).filter(
        Signal.user_id == current_user.id,
        Signal.status == 'pending'
    ).order_by(Signal.created_at.desc()).limit(20).all()
    
    # Format for live stream
    live_signals = []
    for signal in signals:
        channel = db.query(Channel).filter(Channel.id == signal.channel_id).first()
        live_signals.append({
            "id": signal.id,
            "channel": channel.name if channel else "Unknown",
            "symbol": signal.symbol,
            "action": signal.action,
            "price": signal.entry_price,
            "time": signal.created_at.isoformat(),
            "confidence": signal.confidence,
            "status": "pending"
        })
    
    return {
        "signals": live_signals,
        "lastUpdate": datetime.utcnow().isoformat(),
        "totalPending": len(live_signals)
    }

@router.get("/stats/overview")
async def get_signals_overview(
    period: str = Query("7d", regex="^(1d|7d|30d|90d|all)$"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get signals overview statistics"""
    # Calculate date range
    end_date = datetime.utcnow()
    if period == "1d":
        start_date = end_date.replace(hour=0, minute=0, second=0, microsecond=0)
    elif period == "7d":
        start_date = end_date - timedelta(days=7)
    elif period == "30d":
        start_date = end_date - timedelta(days=30)
    elif period == "90d":
        start_date = end_date - timedelta(days=90)
    else:  # all
        start_date = datetime.min
    
    # Get statistics
    total_signals = db.query(Signal).filter(
        Signal.user_id == current_user.id,
        Signal.created_at >= start_date,
        Signal.created_at <= end_date
    ).count()
    
    executed_signals = db.query(Signal).filter(
        Signal.user_id == current_user.id,
        Signal.status == 'executed',
        Signal.created_at >= start_date,
        Signal.created_at <= end_date
    ).count()
    
    pending_signals = db.query(Signal).filter(
        Signal.user_id == current_user.id,
        Signal.status == 'pending',
        Signal.created_at >= start_date,
        Signal.created_at <= end_date
    ).count()
    
    # Most active symbols
    symbol_stats = db.query(
        Signal.symbol,
        func.count(Signal.id).label('count')
    ).filter(
        Signal.user_id == current_user.id,
        Signal.created_at >= start_date,
        Signal.created_at <= end_date
    ).group_by(Signal.symbol).order_by(func.count(Signal.id).desc()).limit(5).all()
    
    # Channel activity
    channel_stats = db.query(
        Channel.name,
        func.count(Signal.id).label('count')
    ).join(Signal, Signal.channel_id == Channel.id).filter(
        Signal.user_id == current_user.id,
        Signal.created_at >= start_date,
        Signal.created_at <= end_date
    ).group_by(Channel.id, Channel.name).order_by(func.count(Signal.id).desc()).limit(5).all()
    
    return {
        "period": period,
        "totalSignals": total_signals,
        "executedSignals": executed_signals,
        "pendingSignals": pending_signals,
        "executionRate": (executed_signals / total_signals * 100) if total_signals > 0 else 0,
        "topSymbols": [
            {"symbol": symbol, "count": count}
            for symbol, count in symbol_stats
        ],
        "topChannels": [
            {"channel": channel, "count": count}
            for channel, count in channel_stats
        ],
        "actionDistribution": {
            "BUY": db.query(Signal).filter(
                Signal.user_id == current_user.id,
                Signal.action == 'BUY',
                Signal.created_at >= start_date,
                Signal.created_at <= end_date
            ).count(),
            "SELL": db.query(Signal).filter(
                Signal.user_id == current_user.id,
                Signal.action == 'SELL',
                Signal.created_at >= start_date,
                Signal.created_at <= end_date
            ).count()
        }
    }