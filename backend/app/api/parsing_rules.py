"""
Signal parsing rules API endpoints
"""
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import ParsingRule
from app.database.crud import (
    get_parsing_rule, get_parsing_rules_by_user, create_parsing_rule, update_parsing_rule
)
from app.schemas.models import ParsingRuleCreate, ParsingRuleResponse, APIResponse
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("/config", response_model=Dict[str, Any])
async def get_parsing_rules_config(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get parsing rules configuration"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get user's parsing rules
    user_rules = get_parsing_rules_by_user(db, user_id, 0, 1000)
    
    # Group rules by type
    keywords = {
        "buy": [],
        "sell": [],
        "stopLoss": [],
        "takeProfit": []
    }
    
    for rule in user_rules:
        if rule.is_active:
            if rule.type in keywords:
                keywords[rule.type].append({
                    "keyword": rule.keyword,
                    "language": rule.language,
                    "id": rule.id
                })
    
    # Default symbols
    symbols = [
        {"symbol": "XAUUSD", "enabled": True},
        {"symbol": "BTCUSD", "enabled": True},
        {"symbol": "ETHUSD", "enabled": True},
        {"symbol": "EURUSD", "enabled": True},
        {"symbol": "GBPUSD", "enabled": True},
        {"symbol": "USDJPY", "enabled": True},
        {"symbol": "GBPJPY", "enabled": True},
        {"symbol": "AUDUSD", "enabled": True},
        {"symbol": "USDCAD", "enabled": True},
        {"symbol": "NZDUSD", "enabled": True},
        {"symbol": "XTIUSD", "enabled": False},
        {"symbol": "NAS100", "enabled": True},
        {"symbol": "SPX500", "enabled": True},
        {"symbol": "DJI30", "enabled": True},
        {"symbol": "US30", "enabled": True},
        {"symbol": "UK100", "enabled": False},
        {"symbol": "GER30", "enabled": False},
        {"symbol": "JP225", "enabled": False}
    ]
    
    # Default ignored patterns
    ignored_patterns = [
        "Forwarded from",
        "⚠️",
        "🚫",
        "This message was deleted",
        "Message deleted",
        "#ad",
        "#sponsored"
    ]
    
    return {
        "keywords": keywords,
        "symbols": symbols,
        "ignoredPatterns": ignored_patterns,
        "language": "en",
        "caseInsensitive": True,
        "symbolAliases": {
            "GOLD": "XAUUSD",
            "OIL": "XTIUSD",
            "NAS": "NAS100",
            "SPX": "SPX500",
            "S&P": "SPX500",
            "DOW": "DJI30",
            "DJI": "DJI30",
            "US30": "US30",
            "UK100": "UK100",
            "GER30": "GER30",
            "DAX": "GER30",
            "JP225": "JP225",
            "NIKKEI": "JP225"
        }
    }

@router.post("/keywords", response_model=ParsingRuleResponse)
async def add_keyword(
    keyword_data: ParsingRuleCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Add new keyword to parsing rules"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Validate keyword type
    valid_types = ["buy", "sell", "stop_loss", "take_profit"]
    if keyword_data.type not in valid_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid keyword type. Must be one of: {', '.join(valid_types)}"
        )
    
    # Check if keyword already exists for this user
    existing_rule = db.query(ParsingRule).filter(
        ParsingRule.user_id == user_id,
        ParsingRule.keyword == keyword_data.keyword,
        ParsingRule.type == keyword_data.type
    ).first()
    
    if existing_rule:
        raise HTTPException(
            status_code=400,
            detail="Keyword already exists"
        )
    
    rule = create_parsing_rule(db, keyword_data, user_id)
    return rule

@router.put("/keywords/{keyword_id}", response_model=ParsingRuleResponse)
async def update_keyword(
    keyword_id: int,
    keyword_data: ParsingRuleCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Update parsing keyword"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    rule = get_parsing_rule(db, keyword_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Keyword not found")
    
    if rule.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    updated_rule = update_parsing_rule(db, keyword_id, keyword_data)
    if not updated_rule:
        raise HTTPException(status_code=404, detail="Keyword not found")
    
    return updated_rule

@router.delete("/keywords/{keyword_id}")
async def delete_keyword(
    keyword_id: int,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Delete parsing keyword"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    rule = get_parsing_rule(db, keyword_id)
    if not rule:
        raise HTTPException(status_code=404, detail="Keyword not found")
    
    if rule.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db.delete(rule)
    db.commit()
    
    return {"message": "Keyword deleted successfully"}

@router.post("/symbols/toggle")
async def toggle_symbol(
    symbol: str,
    enabled: bool,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Toggle symbol monitoring"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # In production, store symbol preferences in database
    # For now, just return success
    
    return {
        "symbol": symbol,
        "enabled": enabled,
        "message": f"Symbol {symbol} {'enabled' if enabled else 'disabled'}"
    }

@router.post("/test-parsing")
async def test_parsing(
    message: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Test parsing rules on a message"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get user's parsing rules
    user_rules = get_parsing_rules_by_user(db, user_id, 0, 1000)
    
    # Extract keywords from rules
    buy_keywords = [r.keyword for r in user_rules if r.type == "buy" and r.is_active]
    sell_keywords = [r.keyword for r in user_rules if r.type == "sell" and r.is_active]
    
    # Test message
    message_lower = message.lower()
    
    # Check for keywords
    detected_keywords = []
    for keyword in buy_keywords + sell_keywords:
        if keyword.lower() in message_lower:
            detected_keywords.append(keyword)
    
    # Check for symbols (simplified)
    symbols = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSD", "ETHUSD"]
    detected_symbols = []
    for symbol in symbols:
        if symbol in message.upper():
            detected_symbols.append(symbol)
    
    # Extract numbers (potential prices)
    import re
    numbers = re.findall(r'\d+\.?\d*', message)
    
    return {
        "message": message,
        "detectedKeywords": detected_keywords,
        "detectedSymbols": detected_symbols,
        "detectedNumbers": numbers,
        "analysis": {
            "hasTradeSignal": len(detected_keywords) > 0 and len(detected_symbols) > 0,
            "hasPrice": len(numbers) > 0,
            "confidence": min(len(detected_keywords) * 0.3 + len(detected_symbols) * 0.4, 1.0)
        }
    }

@router.get("/languages")
async def get_supported_languages(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get supported languages for parsing"""
    return {
        "languages": [
            {"code": "en", "name": "English"},
            {"code": "ar", "name": "Arabic"},
            {"code": "fr", "name": "French"},
            {"code": "es", "name": "Spanish"},
            {"code": "de", "name": "German"},
            {"code": "ru", "name": "Russian"},
            {"code": "zh", "name": "Chinese"},
            {"code": "ja", "name": "Japanese"},
            {"code": "tr", "name": "Turkish"},
            {"code": "fa", "name": "Persian"}
        ],
        "default": "en"
    }