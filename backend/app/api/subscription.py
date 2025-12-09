"""
Subscription management API endpoints
"""
from datetime import datetime, timedelta
from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import User
from app.database.crud import get_user
from app.schemas.models import SubscriptionResponse
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("/current", response_model=Dict[str, Any])
async def get_current_subscription(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get current subscription"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get subscription limits based on plan
    plan_limits = {
        "free": {
            "max_channels": 3,
            "max_accounts": 1,
            "signal_history_days": 7,
            "features": [
                "3 Telegram Channels",
                "Basic Signal Parsing",
                "1 MT5 Account",
                "7-day Signal History",
                "Email Support"
            ]
        },
        "basic": {
            "max_channels": 10,
            "max_accounts": 3,
            "signal_history_days": 30,
            "features": [
                "10 Telegram Channels",
                "Advanced Signal Parsing",
                "3 MT5 Accounts",
                "30-day Signal History",
                "Priority Support",
                "Custom Keywords"
            ]
        },
        "professional": {
            "max_channels": 999,
            "max_accounts": 10,
            "signal_history_days": 90,
            "features": [
                "Unlimited Channels",
                "AI Signal Parsing",
                "10 MT5 Accounts",
                "90-day Signal History",
                "24/7 Priority Support",
                "Custom Rules",
                "Advanced Analytics",
                "Multi-language Support"
            ]
        },
        "enterprise": {
            "max_channels": 9999,
            "max_accounts": 50,
            "signal_history_days": 365,
            "features": [
                "Unlimited Channels",
                "Enterprise AI Parsing",
                "50 MT5 Accounts",
                "1-year Signal History",
                "Dedicated Support",
                "White-label Solution",
                "API Access",
                "Custom Development"
            ]
        }
    }
    
    limits = plan_limits.get(user.plan, plan_limits["free"])
    
    return {
        "plan": user.plan,
        "status": user.subscription_status,
        "startDate": user.created_at.isoformat(),
        "endDate": user.subscription_expires_at.isoformat() if user.subscription_expires_at else None,
        "autoRenew": user.subscription_status == "active",
        "limits": limits,
        "usage": {
            "channels": 0,  # Will be calculated
            "accounts": 0,  # Will be calculated
            "signalsToday": 0  # Will be calculated
        }
    }

@router.post("/upgrade")
async def upgrade_subscription_plan(
    plan_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Upgrade subscription plan"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    valid_plans = ["free", "basic", "professional", "enterprise"]
    if plan_id not in valid_plans:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid plan. Must be one of: {', '.join(valid_plans)}"
        )
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update user plan
    user.plan = plan_id
    user.subscription_status = "active"
    user.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
    db.commit()
    
    return {
        "message": f"Subscription upgraded to {plan_id} plan",
        "plan": user.plan,
        "status": user.subscription_status,
        "expiresAt": user.subscription_expires_at.isoformat()
    }

@router.post("/cancel")
async def cancel_subscription(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Cancel subscription"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Cancel subscription
    user.subscription_status = "cancelled"
    
    # Downgrade to free plan if expired
    if user.subscription_expires_at and user.subscription_expires_at < datetime.utcnow():
        user.plan = "free"
    
    db.commit()
    
    return {
        "message": "Subscription cancelled successfully",
        "currentPlan": user.plan,
        "status": user.subscription_status,
        "validUntil": user.subscription_expires_at.isoformat() if user.subscription_expires_at else None
    }

@router.post("/reactivate")
async def reactivate_subscription(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Reactivate cancelled subscription"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.subscription_status != "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Subscription is not cancelled"
        )
    
    # Reactivate subscription
    user.subscription_status = "active"
    user.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
    db.commit()
    
    return {
        "message": "Subscription reactivated successfully",
        "status": user.subscription_status,
        "expiresAt": user.subscription_expires_at.isoformat()
    }

@router.get("/invoices")
async def get_subscription_invoices(
    skip: int = 0,
    limit: int = 20,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get subscription invoices"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Mock invoices - in production, fetch from payment records
    mock_invoices = [
        {
            "id": f"INV-{i:06d}",
            "date": (datetime.utcnow() - timedelta(days=i*30)).isoformat(),
            "amount": 79.00,
            "currency": "USD",
            "status": "paid",
            "plan": "Professional",
            "period": "monthly",
            "downloadUrl": f"/api/invoice/INV-{i:06d}.pdf"
        }
        for i in range(1, 6)
    ]
    
    return {
        "invoices": mock_invoices[skip:skip+limit],
        "totalCount": len(mock_invoices)
    }

@router.get("/usage")
async def get_usage_statistics(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get subscription usage statistics"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get actual usage data
    from app.database.models import Channel, Account, Signal
    
    channels_count = db.query(Channel).filter(
        Channel.user_id == user_id
    ).count()
    
    accounts_count = db.query(Account).filter(
        Account.user_id == user_id,
        Account.is_active == True
    ).count()
    
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    signals_today = db.query(Signal).filter(
        Signal.user_id == user_id,
        Signal.created_at >= today_start
    ).count()
    
    # Get plan limits
    plan_limits = {
        "free": {"channels": 3, "accounts": 1},
        "basic": {"channels": 10, "accounts": 3},
        "professional": {"channels": 999, "accounts": 10},
        "enterprise": {"channels": 9999, "accounts": 50}
    }
    
    limits = plan_limits.get(user.plan, plan_limits["free"])
    
    return {
        "plan": user.plan,
        "usage": {
            "channels": {
                "used": channels_count,
                "limit": limits["channels"],
                "percentage": min((channels_count / limits["channels"]) * 100, 100) if limits["channels"] > 0 else 0
            },
            "accounts": {
                "used": accounts_count,
                "limit": limits["accounts"],
                "percentage": min((accounts_count / limits["accounts"]) * 100, 100) if limits["accounts"] > 0 else 0
            },
            "signalsToday": signals_today
        },
        "renewalDate": user.subscription_expires_at.isoformat() if user.subscription_expires_at else None,
        "status": user.subscription_status
    }