"""
Pydantic schemas for request/response models
"""
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr, validator

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    first_name: str
    last_name: str

class UserCreate(UserBase):
    password: str
    
    @validator('password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    role: str
    plan: str
    subscription_status: str
    is_active: bool
    created_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True

# Telegram Schemas
class TelegramLoginRequest(BaseModel):
    phone_number: str

class TelegramVerifyRequest(BaseModel):
    phone_number: str
    otp_code: str
    session_id: str

class TelegramSessionResponse(BaseModel):
    id: int
    phone_number: str
    is_authenticated: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Channel Schemas
class ChannelBase(BaseModel):
    telegram_id: str
    name: str
    username: Optional[str] = None
    is_group: bool = False
    is_monitoring: bool = True

class ChannelCreate(ChannelBase):
    pass

class ChannelUpdate(BaseModel):
    name: Optional[str] = None
    is_monitoring: Optional[bool] = None

class ChannelResponse(ChannelBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Signal Schemas
class SignalBase(BaseModel):
    symbol: str
    action: str  # BUY/SELL
    entry_price: Optional[float] = None
    stop_loss: Optional[float] = None
    take_profits: Optional[List[float]] = None
    message: Optional[str] = None
    confidence: float = 1.0
    status: str = 'pending'

class SignalCreate(SignalBase):
    channel_id: int

class SignalUpdate(BaseModel):
    status: Optional[str] = None
    executed_at: Optional[datetime] = None

class SignalResponse(SignalBase):
    id: int
    user_id: int
    channel_id: int
    channel_name: str
    created_at: datetime
    executed_at: Optional[datetime]
    
    class Config:
        from_attributes = True

# Account Schemas
class AccountBase(BaseModel):
    account_number: str
    broker: str
    platform: str  # MT5/MT4/CTrader
    server: str
    is_active: bool = True

class AccountCreate(AccountBase):
    pass

class AccountUpdate(BaseModel):
    broker: Optional[str] = None
    server: Optional[str] = None
    is_active: Optional[bool] = None

class AccountResponse(AccountBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Parsing Rules Schemas
class ParsingRuleBase(BaseModel):
    keyword: str
    type: str  # buy, sell, stop_loss, take_profit
    language: str = "en"
    is_active: bool = True

class ParsingRuleCreate(ParsingRuleBase):
    pass

class ParsingRuleResponse(ParsingRuleBase):
    id: int
    user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Trading Rules Schemas
class TradingRuleConfig(BaseModel):
    lot_size: Dict[str, Any] = {
        "mode": "manual",
        "manual_size": 0.01,
        "risk_percentage": 2
    }
    risk_management: Dict[str, Any] = {
        "trailing_stop": {"enabled": True, "percentage": 5},
        "break_even": {"enabled": True, "break_even_points": 10},
        "partial_close": {"enabled": True, "percentages": [25, 50, 75]}
    }
    limits: Dict[str, Any] = {
        "per_trade_risk": 50,
        "per_trade_profit": 200,
        "daily_drawdown": 500,
        "daily_profit_max": 1000
    }

class TradingRuleCreate(BaseModel):
    name: str
    config: TradingRuleConfig
    is_active: bool = True

class TradingRuleResponse(BaseModel):
    id: int
    user_id: int
    name: str
    config: Dict[str, Any]
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

# Payment Schemas
class PaymentBase(BaseModel):
    amount: float
    currency: str = "USD"
    payment_method: str
    status: str = "pending"

class PaymentCreate(PaymentBase):
    pass

class PaymentResponse(PaymentBase):
    id: int
    user_id: int
    transaction_id: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Affiliate Schemas
class AffiliateBase(BaseModel):
    commission_rate: float = 30.0

class AffiliateResponse(BaseModel):
    id: int
    user_id: int
    affiliate_code: str
    commission_rate: float
    total_earnings: float
    pending_earnings: float
    total_referrals: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Subscription Schemas
class SubscriptionPlan(BaseModel):
    id: str
    name: str
    price: float
    currency: str = "USD"
    interval: str  # monthly, yearly
    features: List[str]
    max_channels: int
    max_accounts: int
    signal_history_days: int

class SubscriptionCreate(BaseModel):
    plan_id: str
    payment_method: str
    billing_period: str = "monthly"

class SubscriptionResponse(BaseModel):
    plan: str
    status: str
    start_date: datetime
    end_date: Optional[datetime]
    auto_renew: bool = True
    
    class Config:
        from_attributes = True

# Token Response
class TokenResponse(BaseModel):
    token: str
    user: UserResponse
    subscription: Optional[Dict[str, Any]] = None

# API Response Schemas
class APIResponse(BaseModel):
    data: Optional[Any] = None
    message: str = "Success"
    status: str = "success"

class ErrorResponse(BaseModel):
    error: str
    detail: Optional[str] = None
    status: str = "error"

# Analytics Schemas
class SignalStats(BaseModel):
    total_signals: int
    executed_signals: int
    pending_signals: int
    execution_rate: float
    most_active_symbol: str
    period: str

class ChannelPerformance(BaseModel):
    channel_name: str
    total_signals: int
    success_rate: float
    avg_confidence: float
    profitable_signals: int
    most_active_symbol: str