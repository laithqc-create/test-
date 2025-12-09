"""
MT4 Socket Server for signal transmission
MT4 uses similar EA socket communication as MT5
"""
import socket
import json
import threading
import time
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime
import struct

logger = logging.getLogger(__name__)

class MT4Server:
    """MT4 Socket Server for receiving signals"""
    
    def __init__(self, host: str = '127.0.0.1', ports: List[int] = None):
        self.host = host
        self.ports = ports or [8887, 8886, 8888]  # Different ports than MT5
        self.server_socket: Optional[socket.socket] = None
        self.clients: List[socket.socket] = []
        self.is_running = False
        self.thread: Optional[threading.Thread] = None
        self.client_info: Dict[socket.socket, Dict] = {}
        
    def start(self) -> bool:
        """Start the MT4 server"""
        for port in self.ports:
            try:
                self.server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                self.server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
                self.server_socket.bind((self.host, port))
                self.server_socket.listen(5)
                self.server_socket.settimeout(1)
                
                self.is_running = True
                
                # Start connection thread
                self.thread = threading.Thread(target=self._accept_connections, daemon=True)
                self.thread.start()
                
                # Start heartbeat thread
                heartbeat_thread = threading.Thread(target=self._send_heartbeats, daemon=True)
                heartbeat_thread.start()
                
                # Start cleanup thread
                cleanup_thread = threading.Thread(target=self._cleanup_disconnected, daemon=True)
                cleanup_thread.start()
                
                logger.info(f"✅ MT4 Server started on {self.host}:{port}")
                return True
                
            except OSError as e:
                logger.warning(f"Port {port} in use, trying next...")
                continue
            except Exception as e:
                logger.error(f"Failed to start MT4 server on port {port}: {e}")
                continue
        
        logger.error("❌ Failed to start MT4 server on any port")
        return False
    
    def _accept_connections(self):
        """Accept incoming connections from MT4 EAs"""
        while self.is_running:
            try:
                client_socket, address = self.server_socket.accept()
                client_socket.settimeout(5)  # 5 second timeout for MT4
                
                # Get client info (MT4 sends account info on connection)
                try:
                    # MT4 EA sends JSON data on connection
                    data = client_socket.recv(1024).decode('utf-8').strip()
                    client_info = json.loads(data) if data else {}
                    
                    self.clients.append(client_socket)
                    self.client_info[client_socket] = {
                        'address': address,
                        'connected_at': datetime.now(),
                        'account': client_info.get('account', 'Unknown'),
                        'symbol': client_info.get('symbol', 'Unknown'),
                        'version': client_info.get('version', '1.0')
                    }
                    
                    logger.info(f"✅ MT4 EA connected from {address} | Account: {client_info.get('account', 'Unknown')}")
                    
                    # Send welcome message
                    welcome = {
                        "status": "connected",
                        "server": "SignalBot MT4 Server",
                        "time": datetime.now().isoformat(),
                        "message": "MT4 EA Connected Successfully"
                    }
                    self._send_to_client(client_socket, welcome)
                    
                except json.JSONDecodeError:
                    # Some MT4 EAs might not send JSON initially
                    self.clients.append(client_socket)
                    self.client_info[client_socket] = {
                        'address': address,
                        'connected_at': datetime.now(),
                        'account': 'Unknown',
                        'symbol': 'Unknown',
                        'version': '1.0'
                    }
                    logger.info(f"✅ MT4 EA connected from {address}")
                    
                    # Send simple welcome
                    client_socket.send(b"CONNECTED\n")
                
            except socket.timeout:
                continue
            except Exception as e:
                if self.is_running:
                    logger.error(f"Error accepting MT4 connection: {e}")
    
    def _send_heartbeats(self):
        """Send periodic heartbeats to keep MT4 connection alive"""
        while self.is_running:
            time.sleep(25)  # MT4 needs more frequent heartbeats
            
            heartbeat = {
                "type": "heartbeat",
                "timestamp": datetime.now().isoformat(),
                "message": "ALIVE"
            }
            
            for client in self.clients[:]:
                try:
                    # MT4 expects simple PONG for heartbeat
                    client.send(b"PONG\n")
                except:
                    pass
    
    def _cleanup_disconnected(self):
        """Cleanup disconnected clients"""
        while self.is_running:
            time.sleep(10)
            for client in self.clients[:]:
                try:
                    # Test connection by sending a small packet
                    client.send(b"")
                except:
                    try:
                        self.clients.remove(client)
                        if client in self.client_info:
                            del self.client_info[client]
                        client.close()
                        logger.info("Removed disconnected MT4 client")
                    except:
                        pass
    
    def send_signal(self, signal_data: Dict[str, Any]) -> bool:
        """Send signal to all connected MT4 clients"""
        if not self.clients:
            logger.warning("⚠️ No MT4 EA connected")
            return False
        
        # Format signal for MT4
        mt4_signal = self._format_for_mt4(signal_data)
        signal_json = json.dumps(mt4_signal) + "\n"
        
        success = False
        for client in self.clients[:]:
            try:
                client.send(signal_json.encode('utf-8'))
                logger.info(f"📤 Signal sent to MT4: {mt4_signal.get('symbol')} {mt4_signal.get('action')}")
                
                # Log which account received it
                if client in self.client_info:
                    acc_info = self.client_info[client]
                    logger.info(f"   → Account: {acc_info.get('account')} | Symbol: {acc_info.get('symbol')}")
                
                success = True
            except Exception as e:
                logger.error(f"❌ Failed to send to MT4: {e}")
                try:
                    self.clients.remove(client)
                    if client in self.client_info:
                        del self.client_info[client]
                    client.close()
                except:
                    pass
        
        return success
    
    def send_signal_to_account(self, signal_data: Dict[str, Any], account_number: str) -> bool:
        """Send signal to specific MT4 account"""
        target_client = None
        
        # Find client by account number
        for client, info in self.client_info.items():
            if info.get('account') == account_number:
                target_client = client
                break
        
        if not target_client:
            logger.warning(f"⚠️ MT4 account {account_number} not connected")
            return False
        
        # Format signal for MT4
        mt4_signal = self._format_for_mt4(signal_data)
        signal_json = json.dumps(mt4_signal) + "\n"
        
        try:
            target_client.send(signal_json.encode('utf-8'))
            logger.info(f"📤 Signal sent to MT4 Account {account_number}: {mt4_signal.get('symbol')} {mt4_signal.get('action')}")
            return True
        except Exception as e:
            logger.error(f"❌ Failed to send to MT4 account {account_number}: {e}")
            return False
    
    def _format_for_mt4(self, signal_data: Dict[str, Any]) -> Dict[str, Any]:
        """Format signal specifically for MT4"""
        # MT4-specific formatting
        mt4_signal = {
            "command": "TRADE",  # MT4 EA expects this command
            "symbol": signal_data.get('symbol', ''),
            "action": signal_data.get('action', ''),  # BUY/SELL
            "price": signal_data.get('price', 0),
            "sl": signal_data.get('stop_loss', 0),  # MT4 uses 'sl'
            "tp": signal_data.get('take_profit', 0),  # MT4 uses 'tp'
            "lot": signal_data.get('lot_size', 0.01),
            "magic": signal_data.get('magic_number', 123456),
            "comment": signal_data.get('comment', f"SignalBot {datetime.now().strftime('%H:%M')}"),
            "timestamp": datetime.now().isoformat(),
            "channel": signal_data.get('channel', ''),
            "confidence": signal_data.get('confidence', 1.0)
        }
        
        # Handle multiple take profits for MT4
        take_profits = signal_data.get('take_profits', [])
        if take_profits:
            # MT4 usually supports only one TP, take the first
            mt4_signal['tp'] = take_profits[0]
            # Store additional TPs in comment
            if len(take_profits) > 1:
                mt4_signal['comment'] += f" | TPs: {','.join(map(str, take_profits))}"
        
        return mt4_signal
    
    def send_order(self, order_data: Dict[str, Any]) -> bool:
        """Send specific order to MT4 (more detailed control)"""
        # Order types supported by MT4
        valid_actions = ['BUY', 'SELL', 'BUYLIMIT', 'SELLLIMIT', 'BUYSTOP', 'SELLSTOP']
        
        if order_data.get('action') not in valid_actions:
            logger.error(f"Invalid MT4 action: {order_data.get('action')}")
            return False
        
        order_json = json.dumps(order_data) + "\n"
        success = False
        
        for client in self.clients[:]:
            try:
                client.send(order_json.encode('utf-8'))
                success = True
                logger.info(f"📤 Order sent to MT4: {order_data}")
            except Exception as e:
                logger.error(f"Failed to send order to MT4: {e}")
        
        return success
    
    def get_connected_accounts(self) -> List[Dict[str, Any]]:
        """Get list of connected MT4 accounts"""
        accounts = []
        for client, info in self.client_info.items():
            accounts.append({
                'account': info.get('account', 'Unknown'),
                'connected_since': info.get('connected_at').isoformat(),
                'symbol': info.get('symbol', 'Unknown'),
                'version': info.get('version', '1.0'),
                'address': f"{info.get('address')[0]}:{info.get('address')[1]}"
            })
        return accounts
    
    def broadcast_message(self, message: str):
        """Broadcast text message to all MT4 clients"""
        broadcast = {
            "type": "message",
            "message": message,
            "timestamp": datetime.now().isoformat()
        }
        
        broadcast_json = json.dumps(broadcast) + "\n"
        
        for client in self.clients[:]:
            try:
                client.send(broadcast_json.encode('utf-8'))
            except:
                pass
    
    def stop(self):
        """Stop the MT4 server"""
        self.is_running = False
        
        # Send disconnect message to all clients
        disconnect_msg = {
            "type": "disconnect",
            "message": "Server shutting down",
            "timestamp": datetime.now().isoformat()
        }
        
        disconnect_json = json.dumps(disconnect_msg) + "\n"
        
        for client in self.clients[:]:
            try:
                client.send(disconnect_json.encode('utf-8'))
                client.close()
            except:
                pass
        
        self.clients.clear()
        self.client_info.clear()
        
        # Close server socket
        if self.server_socket:
            try:
                self.server_socket.close()
            except:
                pass
        
        logger.info("🛑 MT4 Server stopped")

# MT4 EA Example Code (to include in documentation)
MT4_EA_EXAMPLE = '''
// MT4 Expert Advisor (EA) Example
#property copyright "SignalBot"
#property link      "https://signalbot.com"
#property version   "1.00"

// Input parameters
input string   ServerAddress = "127.0.0.1";
input int      ServerPort    = 8887;
input string   AccountID     = "";

// Global variables
int socket;
char buffer[4096];

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
   // Connect to SignalBot server
   socket = SocketCreate();
   if(socket == INVALID_HANDLE)
   {
      Print("Failed to create socket");
      return(INIT_FAILED);
   }
   
   if(!SocketConnect(socket, ServerAddress, ServerPort, 1000))
   {
      Print("Failed to connect to ", ServerAddress, ":", ServerPort);
      SocketClose(socket);
      return(INIT_FAILED);
   }
   
   // Send connection info
   string connectionInfo = StringFormat(
      "{\\"account\\": \\"%s\\", \\"symbol\\": \\"%s\\", \\"version\\": \\"1.0\\"}",
      AccountID, Symbol()
   );
   SocketSend(socket, connectionInfo);
   
   Print("Connected to SignalBot MT4 Server");
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
   SocketClose(socket);
}

//+------------------------------------------------------------------+
//| Expert tick function                                             |
//+------------------------------------------------------------------+
void OnTick()
{
   // Check for incoming signals
   string received = SocketRead(socket, buffer, ArraySize(buffer), 100);
   
   if(received != "")
   {
      ProcessSignal(received);
   }
}

//+------------------------------------------------------------------+
//| Process received signal                                          |
//+------------------------------------------------------------------+
void ProcessSignal(string signalJson)
{
   // Parse JSON signal
   // ... JSON parsing logic ...
   
   // Execute trade based on signal
   if(signal.action == "BUY")
   {
      OrderSend(Symbol(), OP_BUY, signal.lot, Ask, 3, signal.sl, signal.tp, signal.comment, signal.magic);
   }
   else if(signal.action == "SELL")
   {
      OrderSend(Symbol(), OP_SELL, signal.lot, Bid, 3, signal.sl, signal.tp, signal.comment, signal.magic);
   }
}
'''