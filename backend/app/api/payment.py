"""
Payment processing API endpoints
"""
import secrets
from typing import Dict, Any, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import User, Payment
from app.database.crud import get_user
from app.schemas.models import PaymentCreate, PaymentResponse, SubscriptionCreate
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

# Mock subscription plans
SUBSCRIPTION_PLANS = {
    "free": {
        "name": "Free",
        "price": 0,
        "interval": "monthly",
        "features": [
            "3 Telegram Channels",
            "Basic Signal Parsing",
            "1 MT5 Account",
            "7-day Signal History",
            "Email Support"
        ],
        "max_channels": 3,
        "max_accounts": 1,
        "signal_history_days": 7
    },
    "basic": {
        "name": "Basic",
        "price": 29,
        "interval": "monthly",
        "features": [
            "10 Telegram Channels",
            "Advanced Signal Parsing",
            "3 MT5 Accounts",
            "30-day Signal History",
            "Priority Support",
            "Custom Keywords"
        ],
        "max_channels": 10,
        "max_accounts": 3,
        "signal_history_days": 30
    },
    "professional": {
        "name": "Professional",
        "price": 79,
        "interval": "monthly",
        "features": [
            "Unlimited Channels",
            "AI Signal Parsing",
            "10 MT5 Accounts",
            "90-day Signal History",
            "24/7 Priority Support",
            "Custom Rules",
            "Advanced Analytics",
            "Multi-language Support"
        ],
        "max_channels": 999,
        "max_accounts": 10,
        "signal_history_days": 90
    },
    "enterprise": {
        "name": "Enterprise",
        "price": 199,
        "interval": "monthly",
        "features": [
            "Unlimited Channels",
            "Enterprise AI Parsing",
            "50 MT5 Accounts",
            "1-year Signal History",
            "Dedicated Support",
            "White-label Solution",
            "API Access",
            "Custom Development"
        ],
        "max_channels": 9999,
        "max_accounts": 50,
        "signal_history_days": 365
    }
}

@router.get("/plans")
async def get_subscription_plans(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get available subscription plans"""
    return {
        "plans": SUBSCRIPTION_PLANS,
        "currency": "USD",
        "billingPeriods": ["monthly", "yearly"],
        "yearlyDiscount": 20  # 20% discount for yearly billing
    }

@router.post("/checkout")
async def create_checkout_session(
    checkout_data: SubscriptionCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Create checkout session for subscription"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Validate plan
    plan_id = checkout_data.plan_id.lower()
    if plan_id not in SUBSCRIPTION_PLANS:
        raise HTTPException(status_code=400, detail="Invalid plan ID")
    
    plan = SUBSCRIPTION_PLANS[plan_id]
    
    # Calculate price
    price = plan["price"]
    if checkout_data.billing_period == "yearly":
        price = price * 12 * 0.8  # 20% discount for yearly
    
    # Create checkout session
    session_id = f"ch_{secrets.token_urlsafe(16)}"
    
    # Mock payment details based on method
    payment_details = {}
    if checkout_data.payment_method == "card":
        payment_details = {
            "type": "stripe",
            "clientSecret": f"pi_{secrets.token_urlsafe(24)}_secret_{secrets.token_urlsafe(32)}",
            "paymentIntentId": f"pi_{secrets.token_urlsafe(24)}"
        }
    elif checkout_data.payment_method == "usdt":
        payment_details = {
            "type": "crypto",
            "walletAddress": "TXYZ1234567890abcdef",
            "network": "TRC20",
            "amount": price,
            "currency": "USDT"
        }
    elif checkout_data.payment_method == "wallet":
        payment_details = {
            "type": "mobile_wallet",
            "provider": checkout_data.payment_method,  # e.g., "paypal", "skrill"
            "redirectUrl": f"https://payment.provider.com/checkout/{session_id}"
        }
    
    return {
        "sessionId": session_id,
        "planId": plan_id,
        "planName": plan["name"],
        "amount": price,
        "currency": "USD",
        "paymentMethod": checkout_data.payment_method,
        "billingPeriod": checkout_data.billing_period,
        "expiresAt": (datetime.utcnow() + timedelta(hours=1)).isoformat(),
        "paymentDetails": payment_details
    }

@router.post("/process-card")
async def process_card_payment(
    session_id: str,
    card_data: Dict[str, Any],
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Process card payment (mock implementation)"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Validate card data (in production, use Stripe/PayPal SDK)
    required_fields = ["cardNumber", "expiryDate", "cvv", "cardholderName"]
    for field in required_fields:
        if field not in card_data:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required field: {field}"
            )
    
    # Mock payment processing
    payment_id = f"pay_{secrets.token_urlsafe(16)}"
    transaction_id = f"txn_{secrets.token_urlsafe(16)}"
    
    # Create payment record
    payment = Payment(
        user_id=user_id,
        amount=card_data.get("amount", 79),  # Default amount
        currency="USD",
        payment_method="card",
        status="succeeded",
        transaction_id=transaction_id
    )
    db.add(payment)
    
    # Update user subscription
    user = get_user(db, user_id)
    if user:
        user.plan = "professional"  # Update based on actual plan
        user.subscription_status = "active"
        user.subscription_expires_at = datetime.utcnow() + timedelta(days=30)
        db.commit()
    
    return {
        "paymentId": payment_id,
        "transactionId": transaction_id,
        "status": "succeeded",
        "amount": payment.amount,
        "currency": payment.currency,
        "message": "Payment processed successfully",
        "subscription": {
            "plan": user.plan if user else "professional",
            "status": "active",
            "startDate": datetime.utcnow().isoformat(),
            "endDate": (datetime.utcnow() + timedelta(days=30)).isoformat()
        }
    }

@router.post("/process-crypto")
async def process_crypto_payment(
    session_id: str,
    tx_hash: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Process cryptocurrency payment"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Verify transaction (in production, check blockchain)
    if not tx_hash or len(tx_hash) < 10:
        raise HTTPException(status_code=400, detail="Invalid transaction hash")
    
    payment_id = f"pay_{secrets.token_urlsafe(16)}"
    
    # Create payment record
    payment = Payment(
        user_id=user_id,
        amount=79,  # Default amount
        currency="USDT",
        payment_method="crypto",
        status="pending",  # Pending blockchain confirmation
        transaction_id=tx_hash
    )
    db.add(payment)
    db.commit()
    
    return {
        "paymentId": payment_id,
        "transactionId": tx_hash,
        "status": "pending",
        "message": "Payment received, waiting for blockchain confirmation",
        "confirmationsNeeded": 3,
        "currentConfirmations": 0
    }

@router.get("/history")
async def get_payment_history(
    skip: int = 0,
    limit: int = 50,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get user's payment history"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    payments = db.query(Payment).filter(
        Payment.user_id == user_id
    ).order_by(Payment.created_at.desc()).offset(skip).limit(limit).all()
    
    total = db.query(Payment).filter(Payment.user_id == user_id).count()
    
    return {
        "payments": payments,
        "totalCount": total,
        "totalSpent": sum(p.amount for p in payments if p.status == "succeeded")
    }

@router.get("/invoice/{payment_id}")
async def get_invoice(
    payment_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get payment invoice"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    payment = db.query(Payment).filter(
        Payment.transaction_id == payment_id,
        Payment.user_id == user_id
    ).first()
    
    if not payment:
        raise HTTPException(status_code=404, detail="Invoice not found")
    
    user = get_user(db, user_id)
    
    return {
        "invoiceNumber": f"INV-{payment.id:06d}",
        "date": payment.created_at.isoformat(),
        "dueDate": payment.created_at.isoformat(),
        "billTo": {
            "name": f"{user.first_name} {user.last_name}" if user else "Customer",
            "email": user.email if user else ""
        },
        "items": [
            {
                "description": "SignalBot Subscription",
                "quantity": 1,
                "unitPrice": payment.amount,
                "amount": payment.amount
            }
        ],
        "subtotal": payment.amount,
        "tax": 0,
        "total": payment.amount,
        "currency": payment.currency,
        "paymentMethod": payment.payment_method,
        "status": payment.status,
        "transactionId": payment.transaction_id
    }

@router.post("/cancel-subscription")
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
    
    user.subscription_status = "cancelled"
    db.commit()
    
    return {
        "message": "Subscription cancelled successfully",
        "subscriptionEnds": user.subscription_expires_at.isoformat() if user.subscription_expires_at else None,
        "plan": user.plan
    }

@router.post("/upgrade")
async def upgrade_subscription(
    plan_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Upgrade subscription plan"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    if plan_id not in SUBSCRIPTION_PLANS:
        raise HTTPException(status_code=400, detail="Invalid plan ID")
    
    user = get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Calculate prorated upgrade price
    current_plan_price = SUBSCRIPTION_PLANS.get(user.plan, {}).get("price", 0)
    new_plan_price = SUBSCRIPTION_PLANS[plan_id]["price"]
    
    # Simple upgrade logic
    upgrade_price = max(new_plan_price - current_plan_price, 0)
    
    return {
        "currentPlan": user.plan,
        "newPlan": plan_id,
        "upgradePrice": upgrade_price,
        "proRatedCredit": 0,  # Implement prorating logic
        "totalDue": upgrade_price,
        "features": SUBSCRIPTION_PLANS[plan_id]["features"]
    }