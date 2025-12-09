"""
Trading accounts API endpoints (MT5/MT4/CTrader)
"""
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import User, Account
from app.database.crud import (
    get_account, get_accounts_by_user, create_account, update_account
)
from app.schemas.models import (
    AccountCreate, AccountUpdate, AccountResponse, APIResponse
)
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("", response_model=Dict[str, Any])
async def get_accounts(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get user's trading accounts"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    accounts = get_accounts_by_user(db, user_id, skip, limit)
    
    return {
        "accounts": accounts,
        "totalCount": len(accounts)
    }

@router.get("/{account_id}", response_model=AccountResponse)
async def get_account_by_id(
    account_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get specific trading account"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    account = get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return account

@router.post("", response_model=AccountResponse)
async def create_trading_account(
    account_data: AccountCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Create new trading account"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Check if user has reached account limit based on subscription
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get current account count
    current_accounts = get_accounts_by_user(db, user_id, 0, 1000)
    
    # Check limits based on subscription plan
    max_accounts = {
        "free": 1,
        "basic": 3,
        "professional": 10,
        "enterprise": 50
    }.get(user.plan, 1)
    
    if len(current_accounts) >= max_accounts:
        raise HTTPException(
            status_code=400,
            detail=f"Account limit reached. {user.plan} plan allows {max_accounts} accounts."
        )
    
    # Check if account number already exists for this user
    existing_account = db.query(Account).filter(
        Account.user_id == user_id,
        Account.account_number == account_data.account_number
    ).first()
    
    if existing_account:
        raise HTTPException(
            status_code=400,
            detail="Account number already exists"
        )
    
    account = create_account(db, account_data, user_id)
    return account

@router.put("/{account_id}", response_model=AccountResponse)
async def update_trading_account(
    account_id: int,
    account_data: AccountUpdate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Update trading account"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    account = get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    updated_account = update_account(db, account_id, account_data)
    if not updated_account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    return updated_account

@router.delete("/{account_id}")
async def delete_trading_account(
    account_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Delete trading account"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    account = get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    account.is_active = False
    db.commit()
    
    return {"message": "Account deleted successfully"}

@router.post("/{account_id}/test-connection")
async def test_account_connection(
    account_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Test connection to trading account"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    account = get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Mock connection test
    # In production, implement actual MT5/MT4/CTrader connection test
    
    return {
        "success": True,
        "message": f"Connection test successful for {account.platform} account",
        "account": account.account_number,
        "broker": account.broker,
        "server": account.server
    }

@router.get("/{account_id}/balance")
async def get_account_balance(
    account_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get account balance (mock for now)"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    account = get_account(db, account_id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if account.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Mock balance - in production, connect to MT5/MT4 API
    return {
        "account": account.account_number,
        "balance": 10000.00,
        "equity": 10500.00,
        "margin": 1500.00,
        "free_margin": 8500.00,
        "currency": "USD",
        "leverage": "1:100",
        "last_updated": "2024-01-15T10:30:00Z"
    }