"""
Database CRUD operations
"""
from typing import List, Optional, Dict, Any, Union
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, func

from app.database.models import (
    User, TelegramSession, Channel, Signal, Account,
    ParsingRule, TradingRule, Payment, Affiliate
)
from app.schemas.models import (
    UserCreate, UserUpdate, ChannelCreate, ChannelUpdate,
    SignalCreate, SignalUpdate, AccountCreate, AccountUpdate,
    ParsingRuleCreate, TradingRuleCreate, PaymentCreate
)

# User CRUD Operations
def get_user(db: Session, user_id: int) -> Optional[User]:
    """Get user by ID"""
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Get user by email"""
    return db.query(User).filter(User.email == email).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> List[User]:
    """Get list of users with pagination"""
    return db.query(User).offset(skip).limit(limit).all()

def create_user(db: Session, user_data: UserCreate) -> User:
    """Create new user"""
    from app.core.security import get_password_hash
    
    db_user = User(
        email=user_data.email,
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        password_hash=get_password_hash(user_data.password),
        is_active=True
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_data: UserUpdate) -> Optional[User]:
    """Update user information"""
    user = get_user(db, user_id)
    if not user:
        return None
    
    for field, value in user_data.dict(exclude_unset=True).items():
        setattr(user, field, value)
    
    db.commit()
    db.refresh(user)
    return user

def delete_user(db: Session, user_id: int) -> bool:
    """Delete user (soft delete)"""
    user = get_user(db, user_id)
    if not user:
        return False
    
    user.is_active = False
    db.commit()
    return True

# Channel CRUD Operations
def get_channel(db: Session, channel_id: int) -> Optional[Channel]:
    """Get channel by ID"""
    return db.query(Channel).filter(Channel.id == channel_id).first()

def get_channels_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Channel]:
    """Get user's channels"""
    return db.query(Channel).filter(Channel.user_id == user_id).offset(skip).limit(limit).all()

def get_channel_by_telegram_id(db: Session, telegram_id: str, user_id: int) -> Optional[Channel]:
    """Get channel by Telegram ID"""
    return db.query(Channel).filter(
        and_(Channel.telegram_id == telegram_id, Channel.user_id == user_id)
    ).first()

def create_channel(db: Session, channel_data: ChannelCreate, user_id: int) -> Channel:
    """Create new channel"""
    db_channel = Channel(
        user_id=user_id,
        telegram_id=channel_data.telegram_id,
        name=channel_data.name,
        username=channel_data.username,
        is_group=channel_data.is_group,
        is_monitoring=channel_data.is_monitoring
    )
    db.add(db_channel)
    db.commit()
    db.refresh(db_channel)
    return db_channel

def update_channel(db: Session, channel_id: int, channel_data: ChannelUpdate) -> Optional[Channel]:
    """Update channel"""
    channel = get_channel(db, channel_id)
    if not channel:
        return None
    
    for field, value in channel_data.dict(exclude_unset=True).items():
        setattr(channel, field, value)
    
    db.commit()
    db.refresh(channel)
    return channel

def delete_channel(db: Session, channel_id: int) -> bool:
    """Delete channel"""
    channel = get_channel(db, channel_id)
    if not channel:
        return False
    
    db.delete(channel)
    db.commit()
    return True

def toggle_channel_monitoring(db: Session, channel_id: int, monitoring: bool) -> Optional[Channel]:
    """Toggle channel monitoring status"""
    channel = get_channel(db, channel_id)
    if not channel:
        return None
    
    channel.is_monitoring = monitoring
    db.commit()
    db.refresh(channel)
    return channel

# Signal CRUD Operations
def get_signal(db: Session, signal_id: int) -> Optional[Signal]:
    """Get signal by ID"""
    return db.query(Signal).filter(Signal.id == signal_id).first()

def get_signals_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 100,
    status: Optional[str] = None,
    symbol: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
) -> List[Signal]:
    """Get user's signals with filters"""
    query = db.query(Signal).filter(Signal.user_id == user_id)
    
    if status:
        query = query.filter(Signal.status == status)
    
    if symbol:
        query = query.filter(Signal.symbol == symbol)
    
    if start_date:
        query = query.filter(Signal.created_at >= start_date)
    
    if end_date:
        query = query.filter(Signal.created_at <= end_date)
    
    return query.order_by(desc(Signal.created_at)).offset(skip).limit(limit).all()

def create_signal(db: Session, signal_data: SignalCreate, user_id: int, channel_id: int) -> Signal:
    """Create new signal"""
    db_signal = Signal(
        user_id=user_id,
        channel_id=channel_id,
        symbol=signal_data.symbol,
        action=signal_data.action,
        entry_price=signal_data.entry_price,
        stop_loss=signal_data.stop_loss,
        take_profits=signal_data.take_profits,
        message=signal_data.message,
        confidence=signal_data.confidence,
        status=signal_data.status or 'pending'
    )
    db.add(db_signal)
    db.commit()
    db.refresh(db_signal)
    return db_signal

def update_signal(db: Session, signal_id: int, signal_data: SignalUpdate) -> Optional[Signal]:
    """Update signal"""
    signal = get_signal(db, signal_id)
    if not signal:
        return None
    
    for field, value in signal_data.dict(exclude_unset=True).items():
        setattr(signal, field, value)
    
    db.commit()
    db.refresh(signal)
    return signal

def execute_signal(db: Session, signal_id: int) -> Optional[Signal]:
    """Mark signal as executed"""
    signal = get_signal(db, signal_id)
    if not signal:
        return None
    
    signal.status = 'executed'
    signal.executed_at = datetime.utcnow()
    db.commit()
    db.refresh(signal)
    return signal

# Account CRUD Operations
def get_account(db: Session, account_id: int) -> Optional[Account]:
    """Get trading account by ID"""
    return db.query(Account).filter(Account.id == account_id).first()

def get_accounts_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Account]:
    """Get user's trading accounts"""
    return db.query(Account).filter(Account.user_id == user_id).offset(skip).limit(limit).all()

def create_account(db: Session, account_data: AccountCreate, user_id: int) -> Account:
    """Create new trading account"""
    db_account = Account(
        user_id=user_id,
        account_number=account_data.account_number,
        broker=account_data.broker,
        platform=account_data.platform,
        server=account_data.server,
        is_active=account_data.is_active
    )
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    return db_account

def update_account(db: Session, account_id: int, account_data: AccountUpdate) -> Optional[Account]:
    """Update trading account"""
    account = get_account(db, account_id)
    if not account:
        return None
    
    for field, value in account_data.dict(exclude_unset=True).items():
        setattr(account, field, value)
    
    db.commit()
    db.refresh(account)
    return account

# Parsing Rules CRUD Operations
def get_parsing_rule(db: Session, rule_id: int) -> Optional[ParsingRule]:
    """Get parsing rule by ID"""
    return db.query(ParsingRule).filter(ParsingRule.id == rule_id).first()

def get_parsing_rules_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[ParsingRule]:
    """Get user's parsing rules"""
    return db.query(ParsingRule).filter(ParsingRule.user_id == user_id).offset(skip).limit(limit).all()

def create_parsing_rule(db: Session, rule_data: ParsingRuleCreate, user_id: int) -> ParsingRule:
    """Create new parsing rule"""
    db_rule = ParsingRule(
        user_id=user_id,
        keyword=rule_data.keyword,
        type=rule_data.type,
        language=rule_data.language,
        is_active=rule_data.is_active
    )
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule

def update_parsing_rule(db: Session, rule_id: int, rule_data: ParsingRuleCreate) -> Optional[ParsingRule]:
    """Update parsing rule"""
    rule = get_parsing_rule(db, rule_id)
    if not rule:
        return None
    
    for field, value in rule_data.dict(exclude_unset=True).items():
        setattr(rule, field, value)
    
    db.commit()
    db.refresh(rule)
    return rule

# Trading Rules CRUD Operations
def get_trading_rule(db: Session, rule_id: int) -> Optional[TradingRule]:
    """Get trading rule by ID"""
    return db.query(TradingRule).filter(TradingRule.id == rule_id).first()

def get_trading_rules_by_user(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[TradingRule]:
    """Get user's trading rules"""
    return db.query(TradingRule).filter(TradingRule.user_id == user_id).offset(skip).limit(limit).all()

def create_trading_rule(db: Session, rule_data: TradingRuleCreate, user_id: int) -> TradingRule:
    """Create new trading rule"""
    db_rule = TradingRule(
        user_id=user_id,
        name=rule_data.name,
        config=rule_data.config,
        is_active=rule_data.is_active
    )
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule

# Analytics Functions
def get_signal_stats(db: Session, user_id: int, days: int = 30) -> Dict[str, Any]:
    """Get signal statistics for user"""
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=days)
    
    total_signals = db.query(func.count(Signal.id)).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).scalar()
    
    executed_signals = db.query(func.count(Signal.id)).filter(
        and_(
            Signal.user_id == user_id,
            Signal.status == 'executed',
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).scalar()
    
    pending_signals = db.query(func.count(Signal.id)).filter(
        and_(
            Signal.user_id == user_id,
            Signal.status == 'pending',
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).scalar()
    
    # Most active symbol
    most_active_symbol = db.query(
        Signal.symbol, func.count(Signal.id)
    ).filter(
        and_(
            Signal.user_id == user_id,
            Signal.created_at >= start_date,
            Signal.created_at <= end_date
        )
    ).group_by(Signal.symbol).order_by(func.count(Signal.id).desc()).first()
    
    return {
        'total_signals': total_signals or 0,
        'executed_signals': executed_signals or 0,
        'pending_signals': pending_signals or 0,
        'execution_rate': (executed_signals / total_signals * 100) if total_signals > 0 else 0,
        'most_active_symbol': most_active_symbol[0] if most_active_symbol else 'N/A',
        'period': f'{days} days'
    }