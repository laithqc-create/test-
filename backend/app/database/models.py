"""
SQLAlchemy database models
"""
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, 
    DateTime, Text, JSON, ForeignKey, Enum
)
from sqlalchemy.orm import relationship, declarative_base
from sqlalchemy.sql import func
import enum

Base = declarative_base()

class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"
    SUPER_ADMIN = "super_admin"

class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    CANCELLED = "cancelled"
    EXPIRED = "expired"

class SignalStatus(str, enum.Enum):
    PENDING = "pending"
    EXECUTED = "executed"
    SKIPPED = "skipped"
    FAILED = "failed"

class User(Base):
    """User model"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    first_name = Column(String(100))
    last_name = Column(String(100))
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.USER)
    plan = Column(String(50), default="free")
    subscription_status = Column(Enum(SubscriptionStatus), default=SubscriptionStatus.INACTIVE)
    subscription_expires_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    last_login = Column(DateTime, nullable=True)
    trading_rules = relationship("TradingRule")  # Add this line

    # Relationships
    channels = relationship("Channel", back_populates="user")
    signals = relationship("Signal", back_populates="user")
    accounts = relationship("Account", back_populates="user")
    parsing_rules = relationship("ParsingRule", back_populates="user")  # Added this line

class TelegramSession(Base):
    """Telegram session model"""
    __tablename__ = "telegram_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    phone_number = Column(String(50), nullable=False)
    phone_code_hash = Column(String(255))
    session_data = Column(Text)
    user_data = Column(JSON)
    is_authenticated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    expires_at = Column(DateTime)
    
    # Relationships
    user = relationship("User")

class ParsingRule(Base):
    """Parsing rule model for signal extraction"""
    __tablename__ = "parsing_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    pattern = Column(String(500), nullable=False)  # Regex pattern or rule definition
    description = Column(Text, nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=1)  # Rule priority (1=highest)
    rule_type = Column(String(50), default="regex")  # regex, keyword, template
    channel_id = Column(Integer, ForeignKey("channels.id"), nullable=True)  # Optional: specific to channel
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="parsing_rules")
    channel = relationship("Channel")  # Optional relationship

class TradingRule(Base):
    """Trading rule model for automated trading strategies"""
    __tablename__ = "trading_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(100), nullable=False)
    rule_type = Column(String(50), default="risk_management")  # risk_management, entry_rule, exit_rule
    condition = Column(JSON, nullable=False)  # JSON condition logic
    action = Column(JSON, nullable=False)  # JSON action to take
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=1)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User")
    
class Channel(Base):
    """Telegram channel model"""
    __tablename__ = "channels"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    telegram_id = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    username = Column(String(255))
    is_group = Column(Boolean, default=False)
    is_monitoring = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="channels")
    signals = relationship("Signal", back_populates="channel")
    parsing_rules = relationship("ParsingRule")  # Added this line

class Signal(Base):
    """Trade signal model"""
    __tablename__ = "signals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    channel_id = Column(Integer, ForeignKey("channels.id"))
    symbol = Column(String(50), nullable=False)
    action = Column(String(10), nullable=False)  # BUY/SELL
    entry_price = Column(Float)
    stop_loss = Column(Float)
    take_profits = Column(JSON)  # Array of take profit levels
    message = Column(Text)
    confidence = Column(Float, default=1.0)
    status = Column(Enum(SignalStatus), default=SignalStatus.PENDING)
    executed_at = Column(DateTime)
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="signals")
    channel = relationship("Channel", back_populates="signals")

class Account(Base):
    """Trading account model (MT5/MT4/CTrader)"""
    __tablename__ = "accounts"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    account_number = Column(String(50), nullable=False)
    broker = Column(String(100))
    platform = Column(String(20))  # MT5, MT4, CTrader
    server = Column(String(100))
    is_active = Column(Boolean, default=True)
    
    # Platform-specific fields
    platform_data = Column(JSON, default={})  # Store platform-specific config
    
    # For cTrader
    ctrader_client_id = Column(String(100), nullable=True)
    ctrader_client_secret = Column(String(255), nullable=True)
    ctrader_demo = Column(Boolean, default=True)
    
    # For MT4/MT5
    ea_version = Column(String(20), nullable=True)
    magic_number = Column(Integer, default=123456)
    
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="accounts")

class Payment(Base):
    """Payment record"""
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")
    payment_method = Column(String(50))
    status = Column(String(50))
    transaction_id = Column(String(255))
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User")

class Affiliate(Base):
    """Affiliate information"""
    __tablename__ = "affiliates"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    affiliate_code = Column(String(50), unique=True)
    commission_rate = Column(Float, default=30.0)
    total_earnings = Column(Float, default=0.0)
    pending_earnings = Column(Float, default=0.0)
    total_referrals = Column(Integer, default=0)
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    user = relationship("User")