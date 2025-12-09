"""
Signal parsing service with configurable rules
"""
import re
import logging
from typing import Dict, Any, Optional, List
from datetime import datetime

logger = logging.getLogger(__name__)

class SignalParser:
    """Parses Telegram messages for trading signals"""
    
    def __init__(self):
        self.keywords = {
            'buy': ['buy', 'long', '入场', 'شراء', 'اشتري', 'شرا'],
            'sell': ['sell', 'short', 'خروج', 'بيع', 'بيع', 'sell'],
            'stop_loss': ['sl', 'stop loss', 'وقف الخسارة', '止损'],
            'take_profit': ['tp', 'take profit', 'جني الأرباح', '获利了结']
        }
        
        self.symbols = [
            'XAUUSD', 'BTCUSD', 'ETHUSD', 'EURUSD', 'GBPUSD',
            'USDJPY', 'GBPJPY', 'AUDUSD', 'USDCAD', 'NZDUSD',
            'XTIUSD', 'NAS100', 'SPX500', 'DJI30', 'US30',
            'UK100', 'GER30', 'JP225'
        ]
        
        self.symbol_mapping = {
            'GOLD': 'XAUUSD',
            'OIL': 'XTIUSD',
            'NAS': 'NAS100',
            'SPX': 'SPX500',
            'S&P': 'SPX500',
            'DOW': 'DJI30',
            'DJI': 'DJI30',
            'US30': 'US30',
            'UK100': 'UK100',
            'GER30': 'GER30',
            'DAX': 'GER30',
            'JP225': 'JP225',
            'NIKKEI': 'JP225'
        }
        
    def parse_message(self, message: str, channel: str) -> Optional[Dict[str, Any]]:
        """Parse message for trading signals"""
        if not message:
            return None
        
        msg_lower = message.lower()
        msg_upper = message.upper()
        
        # Check for keywords
        action = None
        if any(kw in msg_lower for kw in self.keywords['buy']):
            action = 'BUY'
        elif any(kw in msg_lower for kw in self.keywords['sell']):
            action = 'SELL'
        
        if not action:
            return None
        
        # Extract symbol
        symbol = self.extract_symbol(msg_upper)
        if not symbol:
            return None
        
        # Extract price
        price = self.extract_price(message)
        
        # Extract stop loss and take profit
        stop_loss = self.extract_stop_loss(message)
        take_profits = self.extract_take_profits(message)
        
        # Calculate confidence
        confidence = self.calculate_confidence(
            message, action, symbol, price
        )
        
        return {
            'symbol': symbol,
            'action': action,
            'channel': channel,
            'price': price,
            'stop_loss': stop_loss,
            'take_profits': take_profits,
            'confidence': confidence,
            'timestamp': datetime.utcnow(),
            'raw_message': message[:500]
        }
    
    def extract_symbol(self, message: str) -> Optional[str]:
        """Extract symbol from message"""
        # Check for exact symbol matches
        for symbol in self.symbols:
            if symbol in message:
                return symbol
        
        # Check for aliases
        for alias, mapped_symbol in self.symbol_mapping.items():
            if alias in message:
                return mapped_symbol
        
        return None
    
    def extract_price(self, message: str) -> float:
        """Extract price from message"""
        patterns = [
            r'@\s*(\d+\.?\d*)',          # @ 1800
            r'entry\s*(\d+\.?\d*)',      # entry 1800
            r'at\s*(\d+\.?\d*)',         # at 1800
            r'price\s*(\d+\.?\d*)',      # price 1800
            r'(\d+\.?\d*)\s*(?:usd|eur|gbp|jpy|cad|aud|nzd)',  # 1800 USD
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, message, re.IGNORECASE)
            if matches:
                try:
                    return float(matches[0])
                except (ValueError, TypeError):
                    continue
        
        return 0.0
    
    def extract_stop_loss(self, message: str) -> float:
        """Extract stop loss from message"""
        patterns = [
            r'sl\s*(\d+\.?\d*)',
            r'stop\s*loss\s*(\d+\.?\d*)',
            r'stop\s*at\s*(\d+\.?\d*)',
            r'risk\s*(\d+\.?\d*)',
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, message, re.IGNORECASE)
            if matches:
                try:
                    return float(matches[0])
                except (ValueError, TypeError):
                    continue
        
        return 0.0
    
    def extract_take_profits(self, message: str) -> List[float]:
        """Extract take profits from message"""
        patterns = [
            r'tp\s*(\d+\.?\d*)',
            r'take\s*profit\s*(\d+\.?\d*)',
            r'target\s*(\d+\.?\d*)',
        ]
        
        profits = []
        for pattern in patterns:
            matches = re.findall(pattern, message, re.IGNORECASE)
            for match in matches:
                try:
                    profits.append(float(match))
                except (ValueError, TypeError):
                    continue
        
        return sorted(profits)
    
    def calculate_confidence(self, message: str, action: str, 
                           symbol: str, price: float) -> float:
        """Calculate signal confidence score"""
        confidence = 1.0
        
        # Adjust based on price presence
        if price > 0:
            confidence *= 1.2
        
        # Check for stop loss
        if self.extract_stop_loss(message) > 0:
            confidence *= 1.1
        
        # Check for take profits
        if self.extract_take_profits(message):
            confidence *= 1.1
        
        # Check message length (longer messages often have more details)
        if len(message) > 100:
            confidence *= 1.05
        
        # Check for specific keywords that indicate high confidence
        high_confidence_keywords = [
            'confirmed', 'high probability', 'strong', 
            'أكيد', 'مؤكد', 'قوي'
        ]
        
        for keyword in high_confidence_keywords:
            if keyword in message.lower():
                confidence *= 1.15
                break
        
        return min(confidence, 1.5)  # Cap at 1.5