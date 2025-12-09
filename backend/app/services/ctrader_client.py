"""
cTrader Open API Client for signal transmission
cTrader uses WebSocket with OAuth2 authentication
"""
import asyncio
import json
import logging
import websockets
from typing import Dict, Any, Optional, List
from datetime import datetime, timedelta
import aiohttp
from enum import Enum

logger = logging.getLogger(__name__)

class CTraderOrderType(Enum):
    """cTrader order types"""
    MARKET = "MARKET"
    LIMIT = "LIMIT"
    STOP = "STOP"
    STOP_LOSS = "STOP_LOSS"
    TAKE_PROFIT = "TAKE_PROFIT"

class CTraderPositionAction(Enum):
    """cTrader position actions"""
    OPEN = "OPEN"
    CLOSE = "CLOSE"
    MODIFY = "MODIFY"

class CTraderClient:
    """cTrader WebSocket Client for signal transmission"""
    
    def __init__(
        self,
        client_id: str,
        client_secret: str,
        demo: bool = True,
        account_id: Optional[str] = None
    ):
        self.client_id = client_id
        self.client_secret = client_secret
        self.demo = demo
        self.account_id = account_id
        
        # API endpoints
        self.base_url = "https://demo.ctraderapi.com" if demo else "https://live.ctraderapi.com"
        self.ws_url = f"wss://{'demo' if demo else 'live'}.ctraderapi.com"
        
        # Authentication
        self.access_token: Optional[str] = None
        self.refresh_token: Optional[str] = None
        self.token_expiry: Optional[datetime] = None
        
        # WebSocket
        self.websocket: Optional[websockets.WebSocketClientProtocol] = None
        self.connected = False
        self.ping_task: Optional[asyncio.Task] = None
        
        # Message counters
        self.message_id = 1
        self.pending_requests: Dict[int, asyncio.Future] = {}
        
    async def authenticate(self):
        """Authenticate with cTrader API using OAuth2"""
        try:
            auth_url = f"{self.base_url}/oauth/token"
            
            async with aiohttp.ClientSession() as session:
                async with session.post(auth_url, data={
                    'grant_type': 'client_credentials',
                    'client_id': self.client_id,
                    'client_secret': self.client_secret,
                    'scope': 'accounts, trading'
                }) as response:
                    if response.status == 200:
                        data = await response.json()
                        self.access_token = data['access_token']
                        self.refresh_token = data.get('refresh_token')
                        self.token_expiry = datetime.now() + timedelta(seconds=data['expires_in'])
                        
                        logger.info("✅ cTrader authentication successful")
                        return True
                    else:
                        error = await response.text()
                        logger.error(f"❌ cTrader authentication failed: {error}")
                        return False
                        
        except Exception as e:
            logger.error(f"❌ cTrader authentication error: {e}")
            return False
    
    async def connect(self):
        """Connect to cTrader WebSocket API"""
        if not self.access_token:
            if not await self.authenticate():
                return False
        
        try:
            # Connect to WebSocket
            self.websocket = await websockets.connect(
                f"{self.ws_url}/connect",
                extra_headers={
                    'Authorization': f'Bearer {self.access_token}',
                    'User-Agent': 'SignalBot/1.0'
                }
            )
            
            self.connected = True
            
            # Start ping task
            self.ping_task = asyncio.create_task(self._send_pings())
            
            # Start message handler
            asyncio.create_task(self._handle_messages())
            
            # Get accounts if not specified
            if not self.account_id:
                accounts = await self.get_accounts()
                if accounts:
                    self.account_id = accounts[0]['account_id']
            
            logger.info("✅ Connected to cTrader WebSocket")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to connect to cTrader: {e}")
            return False
    
    async def _send_pings(self):
        """Send periodic pings to keep connection alive"""
        while self.connected:
            try:
                await asyncio.sleep(30)  # cTrader expects pings every 30 seconds
                if self.websocket:
                    await self.websocket.ping()
            except:
                break
    
    async def _handle_messages(self):
        """Handle incoming WebSocket messages"""
        try:
            async for message in self.websocket:
                await self._process_message(message)
        except websockets.exceptions.ConnectionClosed:
            logger.warning("cTrader WebSocket connection closed")
            self.connected = False
        except Exception as e:
            logger.error(f"Error handling cTrader messages: {e}")
            self.connected = False
    
    async def _process_message(self, message: str):
        """Process incoming message"""
        try:
            data = json.loads(message)
            
            # Check for response to pending request
            if 'clientMsgId' in data:
                msg_id = data['clientMsgId']
                if msg_id in self.pending_requests:
                    future = self.pending_requests.pop(msg_id)
                    if not future.done():
                        if 'error' in data:
                            future.set_exception(Exception(data['error']))
                        else:
                            future.set_result(data)
            
            # Handle specific message types
            msg_type = data.get('messageType')
            
            if msg_type == 'orderEvent':
                await self._handle_order_event(data)
            elif msg_type == 'positionEvent':
                await self._handle_position_event(data)
            elif msg_type == 'accountState':
                await self._handle_account_state(data)
            elif msg_type == 'priceUpdate':
                await self._handle_price_update(data)
                
        except json.JSONDecodeError:
            logger.error(f"Invalid JSON message: {message}")
        except Exception as e:
            logger.error(f"Error processing message: {e}")
    
    async def _handle_order_event(self, data: Dict):
        """Handle order events"""
        order = data.get('order', {})
        logger.info(f"cTrader Order Event: {order.get('orderId')} - {order.get('status')}")
    
    async def _handle_position_event(self, data: Dict):
        """Handle position events"""
        position = data.get('position', {})
        logger.info(f"cTrader Position Event: {position.get('positionId')} - {position.get('status')}")
    
    async def _handle_account_state(self, data: Dict):
        """Handle account state updates"""
        balance = data.get('balance', 0)
        equity = data.get('equity', 0)
        margin = data.get('margin', 0)
        
        logger.debug(f"cTrader Account State: Balance=${balance}, Equity=${equity}, Margin=${margin}")
    
    async def _handle_price_update(self, data: Dict):
        """Handle price updates"""
        symbol = data.get('symbol', '')
        bid = data.get('bid', 0)
        ask = data.get('ask', 0)
        
        logger.debug(f"cTrader Price Update: {symbol} Bid={bid}, Ask={ask}")
    
    def _get_next_msg_id(self) -> int:
        """Get next message ID"""
        msg_id = self.message_id
        self.message_id += 1
        return msg_id
    
    async def _send_request(self, message_type: str, payload: Dict) -> Dict:
        """Send request and wait for response"""
        if not self.connected or not self.websocket:
            raise Exception("Not connected to cTrader")
        
        msg_id = self._get_next_msg_id()
        message = {
            'clientMsgId': str(msg_id),
            'messageType': message_type,
            **payload
        }
        
        # Create future for response
        future = asyncio.get_event_loop().create_future()
        self.pending_requests[msg_id] = future
        
        # Send message
        await self.websocket.send(json.dumps(message))
        
        # Wait for response with timeout
        try:
            return await asyncio.wait_for(future, timeout=10.0)
        except asyncio.TimeoutError:
            if msg_id in self.pending_requests:
                del self.pending_requests[msg_id]
            raise Exception("Request timeout")
    
    async def get_accounts(self) -> List[Dict]:
        """Get available trading accounts"""
        try:
            response = await self._send_request('getAccounts', {})
            return response.get('accounts', [])
        except Exception as e:
            logger.error(f"Failed to get cTrader accounts: {e}")
            return []
    
    async def get_symbols(self) -> List[Dict]:
        """Get available trading symbols"""
        try:
            response = await self._send_request('getSymbols', {})
            return response.get('symbols', [])
        except Exception as e:
            logger.error(f"Failed to get cTrader symbols: {e}")
            return []
    
    async def send_signal(self, signal_data: Dict[str, Any]) -> Dict:
        """Send trading signal to cTrader"""
        if not self.account_id:
            raise Exception("No account selected")
        
        # Convert signal to cTrader format
        ctrader_order = self._convert_signal_to_ctrader(signal_data)
        
        try:
            response = await self._send_request('placeOrder', {
                'accountId': self.account_id,
                'order': ctrader_order
            })
            
            logger.info(f"✅ Signal sent to cTrader: {signal_data.get('symbol')} {signal_data.get('action')}")
            return response
            
        except Exception as e:
            logger.error(f"❌ Failed to send signal to cTrader: {e}")
            raise
    
    def _convert_signal_to_ctrader(self, signal_data: Dict[str, Any]) -> Dict[str, Any]:
        """Convert SignalBot signal to cTrader order format"""
        symbol = signal_data.get('symbol', '')
        action = signal_data.get('action', '').upper()
        
        # Determine cTrader order type
        order_type = CTraderOrderType.MARKET.value  # Default to market order
        
        # Determine position side
        position_action = CTraderPositionAction.OPEN.value
        
        # Determine volume (lots)
        volume = signal_data.get('lot_size', 0.01) * 100000  # Convert to units
        
        # Create cTrader order
        order = {
            'symbol': symbol,
            'orderType': order_type,
            'positionAction': position_action,
            'volume': volume,
            'comment': signal_data.get('comment', f"SignalBot {datetime.now().strftime('%H:%M')}"),
            'clientOrderId': f"SB_{int(datetime.now().timestamp())}",
            'timeInForce': 'GTC'  # Good Till Cancelled
        }
        
        # Set order side
        if action == 'BUY':
            order['side'] = 'BUY'
        elif action == 'SELL':
            order['side'] = 'SELL'
        else:
            raise ValueError(f"Invalid action: {action}")
        
        # Add stop loss if provided
        stop_loss = signal_data.get('stop_loss')
        if stop_loss:
            order['stopLoss'] = stop_loss
        
        # Add take profit if provided
        take_profits = signal_data.get('take_profits', [])
        if take_profits:
            # cTrader supports multiple TPs via OCO orders
            order['takeProfit'] = take_profits[0]
        
        return order
    
    async def place_market_order(
        self,
        symbol: str,
        side: str,
        volume: float,
        stop_loss: Optional[float] = None,
        take_profit: Optional[float] = None,
        comment: str = ""
    ) -> Dict:
        """Place market order directly"""
        if not self.account_id:
            raise Exception("No account selected")
        
        order = {
            'symbol': symbol,
            'orderType': CTraderOrderType.MARKET.value,
            'positionAction': CTraderPositionAction.OPEN.value,
            'side': side.upper(),
            'volume': volume,
            'comment': comment or f"SignalBot {datetime.now().strftime('%H:%M:%S')}",
            'clientOrderId': f"SB_MKT_{int(datetime.now().timestamp())}",
            'timeInForce': 'GTC'
        }
        
        if stop_loss:
            order['stopLoss'] = stop_loss
        if take_profit:
            order['takeProfit'] = take_profit
        
        try:
            response = await self._send_request('placeOrder', {
                'accountId': self.account_id,
                'order': order
            })
            
            logger.info(f"✅ Market order placed: {symbol} {side} {volume}")
            return response
            
        except Exception as e:
            logger.error(f"❌ Failed to place market order: {e}")
            raise
    
    async def get_positions(self) -> List[Dict]:
        """Get current open positions"""
        if not self.account_id:
            raise Exception("No account selected")
        
        try:
            response = await self._send_request('getPositions', {
                'accountId': self.account_id
            })
            return response.get('positions', [])
        except Exception as e:
            logger.error(f"Failed to get cTrader positions: {e}")
            return []
    
    async def get_orders(self) -> List[Dict]:
        """Get pending orders"""
        if not self.account_id:
            raise Exception("No account selected")
        
        try:
            response = await self._send_request('getOrders', {
                'accountId': self.account_id
            })
            return response.get('orders', [])
        except Exception as e:
            logger.error(f"Failed to get cTrader orders: {e}")
            return []
    
    async def close_position(self, position_id: str, volume: Optional[float] = None) -> Dict:
        """Close a position"""
        if not self.account_id:
            raise Exception("No account selected")
        
        try:
            response = await self._send_request('closePosition', {
                'accountId': self.account_id,
                'positionId': position_id,
                'volume': volume  # Partial close if specified
            })
            
            logger.info(f"✅ Position {position_id} closed")
            return response
            
        except Exception as e:
            logger.error(f"❌ Failed to close position: {e}")
            raise
    
    async def cancel_order(self, order_id: str) -> Dict:
        """Cancel a pending order"""
        if not self.account_id:
            raise Exception("No account selected")
        
        try:
            response = await self._send_request('cancelOrder', {
                'accountId': self.account_id,
                'orderId': order_id
            })
            
            logger.info(f"✅ Order {order_id} cancelled")
            return response
            
        except Exception as e:
            logger.error(f"❌ Failed to cancel order: {e}")
            raise
    
    async def get_account_summary(self) -> Dict:
        """Get account summary"""
        if not self.account_id:
            raise Exception("No account selected")
        
        try:
            response = await self._send_request('getAccountSummary', {
                'accountId': self.account_id
            })
            return response
        except Exception as e:
            logger.error(f"Failed to get account summary: {e}")
            return {}
    
    async def disconnect(self):
        """Disconnect from cTrader"""
        self.connected = False
        
        if self.ping_task:
            self.ping_task.cancel()
        
        if self.websocket:
            await self.websocket.close()
        
        logger.info("Disconnected from cTrader")

class CTraderManager:
    """Manager for multiple cTrader connections"""
    
    def __init__(self):
        self.clients: Dict[str, CTraderClient] = {}
        self.connections: Dict[str, bool] = {}
    
    async def add_client(self, name: str, client: CTraderClient) -> bool:
        """Add cTrader client"""
        self.clients[name] = client
        success = await client.connect()
        self.connections[name] = success
        return success
    
    async def remove_client(self, name: str):
        """Remove cTrader client"""
        if name in self.clients:
            await self.clients[name].disconnect()
            del self.clients[name]
            del self.connections[name]
    
    async def send_signal_to_all(self, signal_data: Dict[str, Any]) -> Dict[str, Any]:
        """Send signal to all connected cTrader clients"""
        results = {}
        
        for name, client in self.clients.items():
            if self.connections.get(name, False):
                try:
                    result = await client.send_signal(signal_data)
                    results[name] = {"success": True, "data": result}
                except Exception as e:
                    results[name] = {"success": False, "error": str(e)}
            else:
                results[name] = {"success": False, "error": "Not connected"}
        
        return results
    
    async def get_all_accounts(self) -> Dict[str, List[Dict]]:
        """Get accounts for all clients"""
        accounts = {}
        
        for name, client in self.clients.items():
            try:
                client_accounts = await client.get_accounts()
                accounts[name] = client_accounts
            except Exception as e:
                accounts[name] = []
        
        return accounts
    
    async def disconnect_all(self):
        """Disconnect all clients"""
        for client in self.clients.values():
            await client.disconnect()
        
        self.clients.clear()
        self.connections.clear()

# cTrader Configuration Helper
class CTraderConfig:
    """Helper for cTrader configuration"""
    
    @staticmethod
    def get_demo_credentials():
        """Get demo cTrader credentials (for testing)"""
        return {
            "client_id": "your_demo_client_id",
            "client_secret": "your_demo_client_secret",
            "demo": True
        }
    
    @staticmethod
    def get_live_credentials():
        """Get live cTrader credentials"""
        return {
            "client_id": "your_live_client_id",
            "client_secret": "your_live_client_secret",
            "demo": False
        }
    
    @staticmethod
    def validate_credentials(client_id: str, client_secret: str) -> bool:
        """Validate cTrader credentials format"""
        return len(client_id) > 10 and len(client_secret) > 10

# Example usage
async def example_ctrader_usage():
    """Example of how to use cTrader client"""
    
    # Create cTrader client
    client = CTraderClient(
        client_id="your_client_id",
        client_secret="your_client_secret",
        demo=True  # Use demo for testing
    )
    
    # Connect
    if await client.connect():
        print("Connected to cTrader")
        
        # Get accounts
        accounts = await client.get_accounts()
        print(f"Available accounts: {accounts}")
        
        # Send signal
        signal = {
            "symbol": "EURUSD",
            "action": "BUY",
            "price": 1.0850,
            "stop_loss": 1.0800,
            "take_profits": [1.0900, 1.0950],
            "lot_size": 0.01,
            "channel": "Trading Signals",
            "confidence": 0.85
        }
        
        try:
            result = await client.send_signal(signal)
            print(f"Signal sent: {result}")
        except Exception as e:
            print(f"Failed to send signal: {e}")
        
        # Get positions
        positions = await client.get_positions()
        print(f"Open positions: {positions}")
        
        # Disconnect
        await client.disconnect()