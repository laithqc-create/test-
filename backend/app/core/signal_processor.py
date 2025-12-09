"""
Signal processing and analysis
"""
import logging
from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta
import statistics

from app.database.models import Signal
from app.services.signal_parser import SignalParser

logger = logging.getLogger(__name__)

class SignalProcessor:
    """Process and analyze trading signals"""
    
    def __init__(self):
        self.parser = SignalParser()
        self.signals_history: List[Dict] = []
    
    def process_signal(self, message: str, channel_name: str, user_id: int) -> Optional[Dict]:
        """Process a message and extract signal"""
        try:
            # Parse signal from message
            signal_data = self.parser.parse_message(message, channel_name)
            
            if not signal_data:
                return None
            
            # Add user_id and timestamp
            signal_data['user_id'] = user_id
            signal_data['processed_at'] = datetime.utcnow()
            
            # Calculate additional metrics
            signal_data['risk_reward_ratio'] = self.calculate_risk_reward_ratio(
                signal_data.get('price', 0),
                signal_data.get('stop_loss', 0),
                signal_data.get('take_profits', [])
            )
            
            # Add to history
            self.signals_history.append(signal_data)
            
            # Keep only last 1000 signals in memory
            if len(self.signals_history) > 1000:
                self.signals_history = self.signals_history[-1000:]
            
            return signal_data
            
        except Exception as e:
            logger.error(f"Error processing signal: {e}")
            return None
    
    def calculate_risk_reward_ratio(self, entry: float, stop_loss: float, take_profits: List[float]) -> float:
        """Calculate risk to reward ratio"""
        if not entry or not stop_loss or not take_profits:
            return 0.0
        
        risk = abs(entry - stop_loss)
        if risk == 0:
            return 0.0
        
        # Calculate average reward from multiple take profits
        total_reward = 0
        for tp in take_profits:
            total_reward += abs(tp - entry)
        
        avg_reward = total_reward / len(take_profits) if take_profits else 0
        return avg_reward / risk if risk > 0 else 0.0
    
    def analyze_channel_performance(self, channel_name: str, days: int = 30) -> Dict:
        """Analyze channel performance over time"""
        end_date = datetime.utcnow()
        start_date = end_date - timedelta(days=days)
        
        channel_signals = [
            s for s in self.signals_history
            if s.get('channel') == channel_name 
            and start_date <= s.get('processed_at', datetime.min) <= end_date
        ]
        
        if not channel_signals:
            return {
                'total_signals': 0,
                'success_rate': 0.0,
                'avg_confidence': 0.0,
                'profitable_signals': 0
            }
        
        # Calculate success rate (simplified - in production would use actual trade results)
        successful_signals = len([s for s in channel_signals if s.get('confidence', 0) > 0.8])
        
        return {
            'total_signals': len(channel_signals),
            'success_rate': (successful_signals / len(channel_signals)) * 100,
            'avg_confidence': statistics.mean([s.get('confidence', 0) for s in channel_signals]),
            'profitable_signals': successful_signals,
            'most_active_symbol': self._get_most_active_symbol(channel_signals)
        }
    
    def _get_most_active_symbol(self, signals: List[Dict]) -> str:
        """Get most frequently traded symbol"""
        if not signals:
            return "N/A"
        
        symbol_counts = {}
        for signal in signals:
            symbol = signal.get('symbol', 'Unknown')
            symbol_counts[symbol] = symbol_counts.get(symbol, 0) + 1
        
        return max(symbol_counts.items(), key=lambda x: x[1])[0]
    
    def filter_signals_by_confidence(self, signals: List[Dict], min_confidence: float = 0.7) -> List[Dict]:
        """Filter signals by confidence threshold"""
        return [s for s in signals if s.get('confidence', 0) >= min_confidence]
    
    def group_signals_by_symbol(self, signals: List[Dict]) -> Dict[str, List[Dict]]:
        """Group signals by symbol"""
        grouped = {}
        for signal in signals:
            symbol = signal.get('symbol', 'Unknown')
            if symbol not in grouped:
                grouped[symbol] = []
            grouped[symbol].append(signal)
        return grouped