"""
Affiliate system API endpoints
"""
import secrets
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import User, Affiliate, Payment
from app.database.crud import get_user
from app.schemas.models import AffiliateResponse, APIResponse
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

def generate_affiliate_code() -> str:
    """Generate unique affiliate code"""
    return secrets.token_urlsafe(8).upper()[:10]

@router.get("/profile", response_model=Dict[str, Any])
async def get_affiliate_profile(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get affiliate profile"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get or create affiliate profile
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    
    if not affiliate:
        # Create affiliate profile
        affiliate = Affiliate(
            user_id=user_id,
            affiliate_code=generate_affiliate_code(),
            commission_rate=30.0,  # Default commission rate
            total_earnings=0.0,
            pending_earnings=0.0,
            total_referrals=0
        )
        db.add(affiliate)
        db.commit()
        db.refresh(affiliate)
    
    # Generate affiliate link
    base_url = "https://signalbot.com"  # Change to your actual domain
    affiliate_link = f"{base_url}/register?ref={affiliate.affiliate_code}"
    
    # Get referrals (in production, would join with Users table)
    referrals = []  # Placeholder - implement referral logic
    
    return {
        "affiliateLink": affiliate_link,
        "affiliateCode": affiliate.affiliate_code,
        "commissionRate": affiliate.commission_rate,
        "totalReferrals": affiliate.total_referrals,
        "totalEarnings": affiliate.total_earnings,
        "pendingEarnings": affiliate.pending_earnings,
        "lastWithdrawal": None,  # Implement withdrawal tracking
        "referrals": referrals,
        "withdrawalHistory": []
    }

@router.get("/referrals", response_model=Dict[str, Any])
async def get_referrals(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get affiliate referrals"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate profile not found")
    
    # Mock referrals - in production, implement actual referral tracking
    mock_referrals = [
        {
            "id": 1,
            "name": "Ahmed Hassan",
            "email": "ahmed@example.com",
            "plan": "Professional",
            "status": "active",
            "joinDate": "2024-01-15",
            "earnings": 300
        },
        {
            "id": 2,
            "name": "John Smith",
            "email": "john@example.com",
            "plan": "Basic",
            "status": "active",
            "joinDate": "2024-01-10",
            "earnings": 150
        }
    ]
    
    return {
        "referrals": mock_referrals,
        "totalCount": len(mock_referrals)
    }

@router.post("/withdrawal/request")
async def request_withdrawal(
    amount: float,
    method: str = "bank_transfer",  # bank_transfer, paypal, crypto
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Request affiliate earnings withdrawal"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate profile not found")
    
    # Validate withdrawal amount
    if amount < 50:
        raise HTTPException(
            status_code=400,
            detail="Minimum withdrawal amount is $50"
        )
    
    if amount > affiliate.pending_earnings:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient pending earnings. Available: ${affiliate.pending_earnings}"
        )
    
    # Create withdrawal request
    # In production, create a withdrawal record
    
    # Update affiliate earnings
    affiliate.pending_earnings -= amount
    db.commit()
    
    return {
        "message": "Withdrawal request submitted successfully",
        "requestId": "WDR" + str(secrets.randbelow(1000000)),
        "amount": amount,
        "method": method,
        "status": "pending",
        "estimatedProcessing": "5-7 business days"
    }

@router.get("/earnings/stats")
async def get_earnings_stats(
    period: str = "monthly",  # daily, weekly, monthly, yearly
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get affiliate earnings statistics"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate profile not found")
    
    # Mock earnings stats - in production, calculate from actual data
    stats = {
        "totalEarnings": affiliate.total_earnings,
        "pendingEarnings": affiliate.pending_earnings,
        "paidEarnings": affiliate.total_earnings - affiliate.pending_earnings,
        "totalReferrals": affiliate.total_referrals,
        "activeReferrals": 10,  # Mock
        "conversionRate": 15.5,  # Mock
        "averageCommission": 250.0  # Mock
    }
    
    # Add period-based stats
    if period == "monthly":
        stats["periodEarnings"] = 1250.0  # Mock
        stats["periodReferrals"] = 5  # Mock
    elif period == "weekly":
        stats["periodEarnings"] = 350.0  # Mock
        stats["periodReferrals"] = 2  # Mock
    
    return stats

@router.get("/link")
async def get_affiliate_link(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get affiliate referral link"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate profile not found")
    
    base_url = "https://signalbot.com"  # Change to your actual domain
    affiliate_link = f"{base_url}/register?ref={affiliate.affiliate_code}"
    
    return {
        "affiliateLink": affiliate_link,
        "affiliateCode": affiliate.affiliate_code,
        "shareableText": f"Join SignalBot with my referral link and get 20% off! {affiliate_link}"
    }

@router.post("/generate-coupon")
async def generate_affiliate_coupon(
    discount: float,
    max_uses: int = 100,
    expires_days: int = 30,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Generate affiliate discount coupon"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    affiliate = db.query(Affiliate).filter(Affiliate.user_id == user_id).first()
    if not affiliate:
        raise HTTPException(status_code=404, detail="Affiliate profile not found")
    
    # Validate discount
    if discount < 5 or discount > 50:
        raise HTTPException(
            status_code=400,
            detail="Discount must be between 5% and 50%"
        )
    
    # Generate coupon code
    coupon_code = "SIGNAL" + secrets.token_urlsafe(4).upper()
    
    # In production, save coupon to database
    
    return {
        "couponCode": coupon_code,
        "discount": discount,
        "maxUses": max_uses,
        "expiresIn": expires_days,
        "affiliateCode": affiliate.affiliate_code,
        "link": f"https://signalbot.com/register?ref={affiliate.affiliate_code}&coupon={coupon_code}"
    }