"""
Analytics and reporting API endpoints
"""
from datetime import datetime, timedelta
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_

from app.database import get_db
from app.database.models import User, Signal, Channel, Account
from app.database.crud import get_signal_stats
from app.schemas.models import SignalStats, ChannelPerformance
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("/signals/stats")
async def get_signal_analytics(
    period: str = Query("30d", regex="^(7d|30d|90d|1y|all)$"),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get signal analytics"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Convert period to days
    period_days = {
        "7d": 7,
        "30d": 30,
        "90d": 90,
        "1y": 365,
        "all": 3650  # 10 years for "all"
    }.get(period, 30)
    
    # Get basic stats
    stats = get_signal_stats(db, user_id, period_days)
    
    # Get signal trend
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=period_days)
    
    # Daily signal count
    daily_signals = db.query(
        func.date(Signal.created_at).label('date'),
        func.count(Signal.id).label('count')
    ).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).group_by(func.date(Signal.created_at)).all()
    
    # Channel performance
    channel_performance = db.query(
        Channel.name,
        func.count(Signal.id).label('total_signals'),
        func.avg(Signal.confidence).label('avg_confidence')
    ).join(Signal, Signal.channel_id == Channel.id).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).group_by(Channel.id, Channel.name).all()
    
    # Symbol distribution
    symbol_distribution = db.query(
        Signal.symbol,
        func.count(Signal.id).label('count')
    ).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).group_by(Signal.symbol).order_by(func.count(Signal.id).desc()).limit(10).all()
    
    # Action distribution
    action_distribution = db.query(
        Signal.action,
        func.count(Signal.id).label('count')
    ).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).group_by(Signal.action).all()
    
    return {
        "period": period,
        "stats": stats,
        "trend": [
            {"date": str(date), "count": count}
            for date, count in daily_signals
        ],
        "channelPerformance": [
            {
                "channelName": name,
                "totalSignals": total,
                "avgConfidence": float(avg_conf) if avg_conf else 0
            }
            for name, total, avg_conf in channel_performance
        ],
        "symbolDistribution": [
            {"symbol": symbol, "count": count}
            for symbol, count in symbol_distribution
        ],
        "actionDistribution": [
            {"action": action, "count": count}
            for action, count in action_distribution
        ],
        "successRateByChannel": self._calculate_success_rates(db, user_id, start_date, end_date)
    }

@router.get("/performance")
async def get_performance_analytics(
    start_date: datetime = Query(None, description="Start date (ISO format)"),
    end_date: datetime = Query(None, description="End date (ISO format)"),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get detailed performance analytics"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Set default dates if not provided
    if not end_date:
        end_date = datetime.utcnow()
    if not start_date:
        start_date = end_date - timedelta(days=30)
    
    # Get all signals in period
    signals = db.query(Signal).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).all()
    
    if not signals:
        return {
            "period": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "message": "No signals found in this period"
        }
    
    # Calculate performance metrics
    executed_signals = [s for s in signals if s.status == 'executed']
    profitable_signals = self._estimate_profitable_signals(executed_signals)
    
    # Calculate estimated P&L (mock - in production use actual trade data)
    estimated_pl = self._estimate_pnl(executed_signals)
    
    # Win rate
    win_rate = (len(profitable_signals) / len(executed_signals)) * 100 if executed_signals else 0
    
    # Risk/Reward analysis
    avg_risk_reward = self._calculate_avg_risk_reward(executed_signals)
    
    # Most profitable symbols
    symbol_performance = self._analyze_symbol_performance(executed_signals)
    
    return {
        "period": {
            "start": start_date.isoformat(),
            "end": end_date.isoformat()
        },
        "summary": {
            "totalSignals": len(signals),
            "executedSignals": len(executed_signals),
            "profitableSignals": len(profitable_signals),
            "winRate": round(win_rate, 2),
            "estimatedProfitLoss": round(estimated_pl, 2),
            "avgRiskReward": round(avg_risk_reward, 2),
            "maxConsecutiveWins": self._calculate_max_consecutive(executed_signals, profitable=True),
            "maxConsecutiveLosses": self._calculate_max_consecutive(executed_signals, profitable=False)
        },
        "symbolPerformance": symbol_performance,
        "dailyPerformance": self._calculate_daily_performance(signals),
        "confidenceAnalysis": self._analyze_confidence_vs_success(executed_signals)
    }

@router.get("/reports/daily")
async def get_daily_report(
    date: datetime = Query(None, description="Date for report (ISO format)"),
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get daily report"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    if not date:
        date = datetime.utcnow().date()
    
    start_datetime = datetime.combine(date, datetime.min.time())
    end_datetime = datetime.combine(date, datetime.max.time())
    
    # Get signals for the day
    daily_signals = db.query(Signal).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_datetime,
            Signal.created_at <= end_datetime
        )
    ).all()
    
    # Get channels with signals
    channels = db.query(Channel).filter(Channel.user_id == user_id, Channel.is_monitoring == True).all()
    
    # Generate report
    report = {
        "date": date.isoformat(),
        "totalSignals": len(daily_signals),
        "channelsMonitored": len(channels),
        "signalBreakdown": {
            "BUY": len([s for s in daily_signals if s.action == 'BUY']),
            "SELL": len([s for s in daily_signals if s.action == 'SELL']),
            "pending": len([s for s in daily_signals if s.status == 'pending']),
            "executed": len([s for s in daily_signals if s.status == 'executed']),
            "skipped": len([s for s in daily_signals if s.status == 'skipped'])
        },
        "topSymbols": self._get_top_symbols(daily_signals, 5),
        "highConfidenceSignals": [s for s in daily_signals if s.confidence >= 0.8],
        "systemStatus": {
            "telegramConnected": True,  # Mock - implement actual check
            "mt5Connected": True,  # Mock - implement actual check
            "accountsActive": len(db.query(Account).filter(Account.user_id == user_id, Account.is_active == True).all())
        }
    }
    
    return report

# Helper methods
def _calculate_success_rates(self, db: Session, user_id: int, start_date: datetime, end_date: datetime):
    """Calculate success rates by channel (mock implementation)"""
    # In production, this would use actual trade results
    channels = db.query(Channel).filter(Channel.user_id == user_id).all()
    
    success_rates = []
    for channel in channels:
        signals = db.query(Signal).filter(
            and_(
                Signal.user_id == user_id,
                Signal.channel_id == channel.id,
                Signal.created_at >= start_date,
                Signal.created_at <= end_date,
                Signal.status == 'executed'
            )
        ).all()
        
        if signals:
            # Mock success rate based on confidence
            total_conf = sum(s.confidence for s in signals)
            avg_conf = total_conf / len(signals)
            success_rate = min(avg_conf * 100, 95)  # Cap at 95%
            
            success_rates.append({
                "channelName": channel.name,
                "totalSignals": len(signals),
                "successRate": round(success_rate, 2),
                "avgConfidence": round(avg_conf, 2)
            })
    
    return success_rates

def _estimate_profitable_signals(self, signals: List[Signal]) -> List[Signal]:
    """Estimate which signals were profitable (mock)"""
    profitable = []
    for signal in signals:
        # Simple mock: 80% of high confidence signals are profitable
        if signal.confidence >= 0.8:
            profitable.append(signal)
    return profitable

def _estimate_pnl(self, signals: List[Signal]) -> float:
    """Estimate profit/loss (mock)"""
    total = 0
    for signal in signals:
        # Mock P&L calculation
        base_pnl = 100  # Base $ per signal
        if signal.confidence >= 0.8:
            total += base_pnl * 1.5  # Win
        elif signal.confidence >= 0.5:
            total += base_pnl * 0.5  # Small win
        else:
            total -= base_pnl * 0.7  # Loss
    return total

def _calculate_avg_risk_reward(self, signals: List[Signal]) -> float:
    """Calculate average risk/reward ratio"""
    if not signals:
        return 0.0
    
    total_rr = 0
    count = 0
    
    for signal in signals:
        if signal.entry_price and signal.stop_loss and signal.take_profits:
            risk = abs(signal.entry_price - signal.stop_loss)
            if risk > 0:
                # Calculate average reward from take profits
                total_reward = 0
                for tp in signal.take_profits:
                    total_reward += abs(tp - signal.entry_price)
                avg_reward = total_reward / len(signal.take_profits) if signal.take_profits else 0
                
                total_rr += avg_reward / risk
                count += 1
    
    return total_rr / count if count > 0 else 0.0

def _analyze_symbol_performance(self, signals: List[Signal]) -> List[Dict]:
    """Analyze performance by symbol"""
    symbol_stats = {}
    
    for signal in signals:
        symbol = signal.symbol
        if symbol not in symbol_stats:
            symbol_stats[symbol] = {
                "total": 0,
                "profitable": 0,
                "totalPnl": 0
            }
        
        symbol_stats[symbol]["total"] += 1
        # Mock profitable check
        if signal.confidence >= 0.7:
            symbol_stats[symbol]["profitable"] += 1
            symbol_stats[symbol]["totalPnl"] += 150
        else:
            symbol_stats[symbol]["totalPnl"] -= 70
    
    performance = []
    for symbol, stats in symbol_stats.items():
        win_rate = (stats["profitable"] / stats["total"]) * 100 if stats["total"] > 0 else 0
        performance.append({
            "symbol": symbol,
            "totalSignals": stats["total"],
            "profitableSignals": stats["profitable"],
            "winRate": round(win_rate, 2),
            "totalPnl": round(stats["totalPnl"], 2),
            "avgPnlPerSignal": round(stats["totalPnl"] / stats["total"], 2) if stats["total"] > 0 else 0
        })
    
    return sorted(performance, key=lambda x: x["totalPnl"], reverse=True)

def _calculate_daily_performance(self, signals: List[Signal]) -> List[Dict]:
    """Calculate daily performance"""
    daily_data = {}
    
    for signal in signals:
        date_str = signal.created_at.date().isoformat()
        if date_str not in daily_data:
            daily_data[date_str] = {
                "date": date_str,
                "totalSignals": 0,
                "executedSignals": 0,
                "estimatedPnl": 0
            }
        
        daily_data[date_str]["totalSignals"] += 1
        if signal.status == 'executed':
            daily_data[date_str]["executedSignals"] += 1
            # Mock P&L
            daily_data[date_str]["estimatedPnl"] += 100 if signal.confidence >= 0.7 else -50
    
    return list(daily_data.values())

def _analyze_confidence_vs_success(self, signals: List[Signal]) -> Dict:
    """Analyze correlation between confidence and success"""
    if not signals:
        return {}
    
    confidence_buckets = {
        "0-0.3": {"total": 0, "profitable": 0},
        "0.3-0.5": {"total": 0, "profitable": 0},
        "0.5-0.7": {"total": 0, "profitable": 0},
        "0.7-0.9": {"total": 0, "profitable": 0},
        "0.9-1.0": {"total": 0, "profitable": 0}
    }
    
    for signal in signals:
        conf = signal.confidence
        if conf <= 0.3:
            bucket = "0-0.3"
        elif conf <= 0.5:
            bucket = "0.3-0.5"
        elif conf <= 0.7:
            bucket = "0.5-0.7"
        elif conf <= 0.9:
            bucket = "0.7-0.9"
        else:
            bucket = "0.9-1.0"
        
        confidence_buckets[bucket]["total"] += 1
        # Mock profitable check
        if conf >= 0.7:
            confidence_buckets[bucket]["profitable"] += 1
    
    analysis = []
    for bucket, stats in confidence_buckets.items():
        if stats["total"] > 0:
            success_rate = (stats["profitable"] / stats["total"]) * 100
            analysis.append({
                "confidenceRange": bucket,
                "totalSignals": stats["total"],
                "successRate": round(success_rate, 2)
            })
    
    return {"confidenceAnalysis": analysis}

def _calculate_max_consecutive(self, signals: List[Signal], profitable: bool = True) -> int:
    """Calculate maximum consecutive wins/losses"""
    if not signals:
        return 0
    
    max_streak = 0
    current_streak = 0
    
    for signal in signals:
        # Mock profitable check
        is_profitable = signal.confidence >= 0.7
        
        if is_profitable == profitable:
            current_streak += 1
            max_streak = max(max_streak, current_streak)
        else:
            current_streak = 0
    
    return max_streak

def _get_top_symbols(self, signals: List[Signal], limit: int = 5) -> List[Dict]:
    """Get top symbols by frequency"""
    from collections import Counter
    
    symbols = [s.symbol for s in signals]
    symbol_counts = Counter(symbols)
    
    top_symbols = []
    for symbol, count in symbol_counts.most_common(limit):
        top_symbols.append({
            "symbol": symbol,
            "count": count,
            "percentage": round((count / len(signals)) * 100, 2) if signals else 0
        })
    
    return top_symbols