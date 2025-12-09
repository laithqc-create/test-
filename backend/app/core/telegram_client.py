"""
Telegram client management and signal monitoring
"""
import asyncio
import json
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime

from telethon import TelegramClient, events
from telethon.errors import SessionPasswordNeededError
from sqlalchemy.orm import Session

from app.config import settings
from app.database.models import TelegramSession, Channel, Signal
from app.services.signal_parser import SignalParser
from app.services.mt5_server import MT5Server

logger = logging.getLogger(__name__)

class TelegramClientManager:
    """Manages Telegram client and signal monitoring"""
    
    def __init__(self):
        self.clients: Dict[str, TelegramClient] = {}
        self.monitored_channels: List[str] = []
        self.is_connected = False
        self.monitoring_status = "stopped"
        self.signal_parser = SignalParser()
        self.mt5_server = MT5Server()
        
    async def create_client(self) -> TelegramClient:
        """Create new Telegram client"""
        client = TelegramClient(
            f'session_{datetime.now().timestamp()}',
            settings.TELEGRAM_API_ID,
            settings.TELEGRAM_API_HASH
        )
        await client.connect()
        return client
    
    async def restore_client(self, session_data: Dict[str, Any]) -> TelegramClient:
        """Restore client from session data"""
        client = TelegramClient(
            session_data.get('dc_id', 0),
            settings.TELEGRAM_API_ID,
            settings.TELEGRAM_API_HASH,
            session=session_data
        )
        await client.connect()
        return client
    
    async def start_monitoring(self, db: Session):
        """Start monitoring Telegram channels"""
        if self.monitoring_status == "running":
            logger.warning("Monitoring already running")
            return
        
        try:
            # Get authenticated session
            session = db.query(TelegramSession).filter(
                TelegramSession.is_authenticated == True
            ).first()
            
            if not session:
                logger.error("No authenticated Telegram session")
                return
            
            # Get monitored channels
            channels = db.query(Channel).filter(Channel.is_monitoring == True).all()
            self.monitored_channels = [str(ch.telegram_id) for ch in channels]
            
            # Restore client
            client = await self.restore_client(json.loads(session.session_data))
            self.clients[session.phone_number] = client
            self.is_connected = True
            
            # Setup message handler
            @client.on(events.NewMessage())
            async def handler(event):
                await self.handle_message(event, db)
            
            # Start listening
            await client.start()
            self.monitoring_status = "running"
            
            logger.info(f"Started monitoring {len(channels)} channels")
            
            # Start MT5 server
            self.mt5_server.start()
            
            # Keep monitoring
            while self.monitoring_status == "running":
                await asyncio.sleep(1)
                
        except Exception as e:
            logger.error(f"Monitoring failed: {e}")
            self.monitoring_status = "stopped"
            raise
    
    async def handle_message(self, event, db: Session):
        """Handle incoming Telegram message"""
        try:
            chat = await event.get_chat()
            channel_id = str(chat.id)
            
            # Check if channel is monitored
            if channel_id not in self.monitored_channels:
                return
            
            channel = db.query(Channel).filter(
                Channel.telegram_id == channel_id
            ).first()
            
            if not channel:
                return
            
            message_text = event.message.text or event.message.caption or ""
            
            # Parse signal
            signal_data = self.signal_parser.parse_message(
                message_text,
                channel.name
            )
            
            if signal_data:
                # Save to database
                signal = Signal(
                    channel_id=channel.id,
                    symbol=signal_data['symbol'],
                    action=signal_data['action'],
                    entry_price=signal_data.get('price'),
                    stop_loss=signal_data.get('stop_loss'),
                    take_profits=signal_data.get('take_profits'),
                    message=message_text[:500],
                    confidence=signal_data.get('confidence', 1.0),
                    status='pending'
                )
                db.add(signal)
                db.commit()
                db.refresh(signal)
                
                logger.info(f"Signal detected: {signal.symbol} {signal.action}")
                
                # Send to MT5
                if self.mt5_server.is_running:
                    self.mt5_server.send_signal(signal_data)
                
        except Exception as e:
            logger.error(f"Error handling message: {e}")
    
    def stop_monitoring(self):
        """Stop monitoring Telegram channels"""
        self.monitoring_status = "stopped"
        self.is_connected = False
        
        # Stop MT5 server
        self.mt5_server.stop()
        
        logger.info("Monitoring stopped")
    
    async def cleanup(self):
        """Cleanup all clients"""
        for phone, client in self.clients.items():
            if client.is_connected():
                await client.disconnect()
        self.clients.clear()