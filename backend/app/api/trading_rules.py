"""
Trading rules configuration API endpoints
"""
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.database.models import TradingRule
from app.database.crud import (
    get_trading_rule, get_trading_rules_by_user, create_trading_rule
)
from app.schemas.models import TradingRuleCreate, TradingRuleResponse, TradingRuleConfig
from app.core.security import get_user_id_from_token

router = APIRouter()
security = HTTPBearer()

@router.get("/global", response_model=Dict[str, Any])
async def get_global_trading_rules(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get global trading rules configuration"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get user's trading rules
    user_rules = get_trading_rules_by_user(db, user_id, 0, 100)
    
    # Find active global rule
    global_rule = None
    for rule in user_rules:
        if rule.name == "global" and rule.is_active:
            global_rule = rule
            break
    
    # Default configuration
    default_config = TradingRuleConfig().dict()
    
    if global_rule:
        # Merge default with user configuration
        config = default_config.copy()
        if global_rule.config:
            config.update(global_rule.config)
        
        return config
    else:
        # Create default global rule if not exists
        rule_data = TradingRuleCreate(
            name="global",
            config=default_config,
            is_active=True
        )
        create_trading_rule(db, rule_data, user_id)
        return default_config

@router.put("/global", response_model=Dict[str, Any])
async def update_global_trading_rules(
    config: Dict[str, Any],
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Update global trading rules"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Validate required fields
    required_sections = ["lot_size", "risk_management", "limits"]
    for section in required_sections:
        if section not in config:
            raise HTTPException(
                status_code=400,
                detail=f"Missing required section: {section}"
            )
    
    # Get or create global rule
    user_rules = get_trading_rules_by_user(db, user_id, 0, 100)
    global_rule = None
    
    for rule in user_rules:
        if rule.name == "global":
            global_rule = rule
            break
    
    if global_rule:
        # Update existing rule
        global_rule.config = config
        db.commit()
        db.refresh(global_rule)
    else:
        # Create new global rule
        rule_data = TradingRuleCreate(
            name="global",
            config=config,
            is_active=True
        )
        global_rule = create_trading_rule(db, rule_data, user_id)
    
    return {
        "message": "Trading rules updated successfully",
        "config": global_rule.config
    }

@router.get("/symbol/{symbol}", response_model=Dict[str, Any])
async def get_symbol_trading_rules(
    symbol: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Get trading rules for specific symbol"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get symbol-specific rule
    user_rules = get_trading_rules_by_user(db, user_id, 0, 100)
    
    symbol_rule = None
    for rule in user_rules:
        if rule.name.lower() == symbol.lower() and rule.is_active:
            symbol_rule = rule
            break
    
    # Get global rules as base
    global_config = await get_global_trading_rules(credentials, db)
    
    if symbol_rule and symbol_rule.config:
        # Merge symbol-specific rules with global rules
        # Symbol rules override global rules
        merged_config = global_config.copy()
        merged_config.update(symbol_rule.config)
        return merged_config
    
    return global_config

@router.put("/symbol/{symbol}", response_model=Dict[str, Any])
async def update_symbol_trading_rules(
    symbol: str,
    config: Dict[str, Any],
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Update trading rules for specific symbol"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get or create symbol rule
    user_rules = get_trading_rules_by_user(db, user_id, 0, 100)
    symbol_rule = None
    
    for rule in user_rules:
        if rule.name.lower() == symbol.lower():
            symbol_rule = rule
            break
    
    if symbol_rule:
        # Update existing rule
        symbol_rule.config = config
        db.commit()
        db.refresh(symbol_rule)
    else:
        # Create new symbol rule
        rule_data = TradingRuleCreate(
            name=symbol.upper(),
            config=config,
            is_active=True
        )
        symbol_rule = create_trading_rule(db, rule_data, user_id)
    
    return {
        "message": f"Trading rules for {symbol} updated successfully",
        "config": symbol_rule.config
    }

@router.get("/presets")
async def get_trading_rule_presets(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get trading rule presets"""
    return {
        "presets": {
            "conservative": {
                "name": "Conservative",
                "description": "Low risk, high safety",
                "lot_size": {
                    "mode": "auto",
                    "risk_percentage": 1,
                    "max_lot": 0.5
                },
                "risk_management": {
                    "trailing_stop": {"enabled": True, "percentage": 10},
                    "break_even": {"enabled": True, "break_even_points": 20},
                    "partial_close": {"enabled": True, "percentages": [30, 50, 70]}
                },
                "limits": {
                    "per_trade_risk": 25,
                    "per_trade_profit": 100,
                    "daily_drawdown": 250,
                    "daily_profit_max": 500
                }
            },
            "balanced": {
                "name": "Balanced",
                "description": "Moderate risk/reward",
                "lot_size": {
                    "mode": "auto",
                    "risk_percentage": 2,
                    "max_lot": 1.0
                },
                "risk_management": {
                    "trailing_stop": {"enabled": True, "percentage": 7},
                    "break_even": {"enabled": True, "break_even_points": 15},
                    "partial_close": {"enabled": True, "percentages": [25, 50, 75]}
                },
                "limits": {
                    "per_trade_risk": 50,
                    "per_trade_profit": 150,
                    "daily_drawdown": 500,
                    "daily_profit_max": 1000
                }
            },
            "aggressive": {
                "name": "Aggressive",
                "description": "High risk, high reward",
                "lot_size": {
                    "mode": "auto",
                    "risk_percentage": 3,
                    "max_lot": 2.0
                },
                "risk_management": {
                    "trailing_stop": {"enabled": False, "percentage": 5},
                    "break_even": {"enabled": False, "break_even_points": 10},
                    "partial_close": {"enabled": False, "percentages": []}
                },
                "limits": {
                    "per_trade_risk": 100,
                    "per_trade_profit": 300,
                    "daily_drawdown": 1000,
                    "daily_profit_max": 2000
                }
            },
            "scalping": {
                "name": "Scalping",
                "description": "Quick trades, small profits",
                "lot_size": {
                    "mode": "manual",
                    "manual_size": 0.1,
                    "risk_percentage": 0.5
                },
                "risk_management": {
                    "trailing_stop": {"enabled": False, "percentage": 0},
                    "break_even": {"enabled": False, "break_even_points": 0},
                    "partial_close": {"enabled": False, "percentages": []}
                },
                "limits": {
                    "per_trade_risk": 10,
                    "per_trade_profit": 20,
                    "daily_drawdown": 100,
                    "daily_profit_max": 200
                }
            }
        }
    }

@router.post("/apply-preset/{preset_name}")
async def apply_trading_rule_preset(
    preset_name: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Apply trading rule preset"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get preset
    presets = await get_trading_rule_presets(credentials)
    preset_data = presets["presets"].get(preset_name.lower())
    
    if not preset_data:
        raise HTTPException(
            status_code=400,
            detail=f"Preset '{preset_name}' not found. Available: {', '.join(presets['presets'].keys())}"
        )
    
    # Apply preset to global rules
    config = preset_data.copy()
    config.pop("name", None)
    config.pop("description", None)
    
    return await update_global_trading_rules(config, credentials, db)

@router.post("/test-calculation")
async def test_trade_calculation(
    symbol: str,
    action: str,
    entry_price: float,
    stop_loss: float,
    take_profit: float,
    account_balance: float = 10000,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    """Test trade calculation with current rules"""
    user_id = get_user_id_from_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    # Get trading rules for symbol
    rules = await get_symbol_trading_rules(symbol, credentials, db)
    
    # Calculate position size
    risk_amount = 0
    lot_size = 0
    margin_required = 0
    
    if rules["lot_size"]["mode"] == "auto":
        # Auto risk-based calculation
        risk_percentage = rules["lot_size"]["risk_percentage"]
        risk_amount = account_balance * (risk_percentage / 100)
        
        # Calculate pip value (simplified)
        pip_value = 10 if "JPY" in symbol else 1
        stop_pips = abs(entry_price - stop_loss) * (100 if "JPY" in symbol else 10000)
        
        if stop_pips > 0:
            lot_size = risk_amount / (stop_pips * pip_value)
        
        # Apply max lot limit
        max_lot = rules["lot_size"].get("max_lot", 100)
        lot_size = min(lot_size, max_lot)
    else:
        # Manual lot size
        lot_size = rules["lot_size"].get("manual_size", 0.01)
        risk_amount = lot_size * abs(entry_price - stop_loss) * 100000
    
    # Calculate margin (simplified)
    leverage = 100  # Default leverage
    margin_required = (lot_size * 100000) / leverage
    
    # Check limits
    per_trade_risk_limit = rules["limits"]["per_trade_risk"]
    per_trade_profit_limit = rules["limits"]["per_trade_profit"]
    
    # Calculate potential profit
    potential_profit = lot_size * abs(take_profit - entry_price) * 100000
    
    warnings = []
    if risk_amount > per_trade_risk_limit:
        warnings.append(f"Risk amount (${risk_amount:.2f}) exceeds per-trade limit (${per_trade_risk_limit})")
    
    if potential_profit > per_trade_profit_limit:
        warnings.append(f"Potential profit (${potential_profit:.2f}) exceeds per-trade limit (${per_trade_profit_limit})")
    
    if margin_required > account_balance * 0.5:
        warnings.append(f"Margin required (${margin_required:.2f}) is high relative to account balance")
    
    return {
        "symbol": symbol,
        "action": action,
        "entryPrice": entry_price,
        "stopLoss": stop_loss,
        "takeProfit": take_profit,
        "calculations": {
            "lotSize": round(lot_size, 2),
            "riskAmount": round(risk_amount, 2),
            "riskPercentage": round((risk_amount / account_balance) * 100, 2),
            "potentialProfit": round(potential_profit, 2),
            "riskRewardRatio": round(abs(take_profit - entry_price) / abs(entry_price - stop_loss), 2),
            "marginRequired": round(margin_required, 2),
            "freeMarginAfter": round(account_balance - margin_required, 2)
        },
        "limits": {
            "perTradeRisk": per_trade_risk_limit,
            "perTradeProfit": per_trade_profit_limit,
            "dailyDrawdown": rules["limits"]["daily_drawdown"],
            "dailyProfitMax": rules["limits"]["daily_profit_max"]
        },
        "warnings": warnings,
        "recommendation": "Proceed" if not warnings else "Review trade parameters"
    }