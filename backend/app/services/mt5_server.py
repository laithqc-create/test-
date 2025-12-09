"""
MT5 Socket Server for signal transmission
"""
import socket
import json
import threading
import time
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

class MT5Server:
    """MT5 Socket Server for receiving signals"""
    
    def __init__(self, host: str = '127.0.0.1', ports: List[int] = None):
        self.host = host
        self.ports = ports or [8899, 8888, 8890, 8891]
        self.server_socket: Optional[socket.socket] = None
        self.clients: List[socket.socket] = []
        self.is_running = False
        self.thread: Optional[threading.Thread] = None
        
    def start(self) -> bool:
        """Start the MT5 server"""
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
                
                logger.info(f"MT5 Server started on {self.host}:{port}")
                return True
                
            except OSError as e:
                logger.warning(f"Port {port} in use, trying next...")
                continue
        
        logger.error("Failed to start MT5 server on any port")
        return False
    
    def _accept_connections(self):
        """Accept incoming connections"""
        while self.is_running:
            try:
                client_socket, address = self.server_socket.accept()
                client_socket.settimeout(1)
                
                self.clients.append(client_socket)
                logger.info(f"MT5 EA connected from {address}")
                
                # Send welcome message
                welcome = {
                    "status": "connected",
                    "message": "MT5 EA Connected to SignalBot",
                    "time": datetime.now().isoformat()
                }
                self._send_to_client(client_socket, welcome)
                
            except socket.timeout:
                continue
            except Exception as e:
                if self.is_running:
                    logger.error(f"Error accepting connection: {e}")
    
    def _send_heartbeats(self):
        """Send periodic heartbeats to keep connection alive"""
        while self.is_running:
            time.sleep(30)  # Every 30 seconds
            
            heartbeat = {
                "type": "heartbeat",
                "timestamp": datetime.now().isoformat()
            }
            
            self._send_to_all(heartbeat)
    
    def send_signal(self, signal_data: Dict[str, Any]) -> bool:
        """Send signal to all connected MT5 clients"""
        if not self.clients:
            logger.warning("No MT5 EA connected")
            return False
        
        signal_json = {
            "type": "signal",
            "timestamp": datetime.now().isoformat(),
            **signal_data
        }
        
        success = self._send_to_all(signal_json)
        
        if success:
            logger.info(f"Signal sent to MT5: {signal_data.get('symbol')} {signal_data.get('action')}")
        else:
            logger.warning("Failed to send signal to MT5")
        
        return success
    
    def _send_to_client(self, client: socket.socket, data: Dict[str, Any]) -> bool:
        """Send data to specific client"""
        try:
            json_data = json.dumps(data) + "\n"
            client.send(json_data.encode('utf-8'))
            return True
        except Exception as e:
            logger.error(f"Failed to send to client: {e}")
            try:
                self.clients.remove(client)
                client.close()
            except:
                pass
            return False
    
    def _send_to_all(self, data: Dict[str, Any]) -> bool:
        """Send data to all connected clients"""
        if not self.clients:
            return False
        
        success = False
        json_data = json.dumps(data) + "\n"
        
        for client in self.clients[:]:  # Create a copy
            try:
                client.send(json_data.encode('utf-8'))
                success = True
            except Exception as e:
                logger.warning(f"Client disconnected: {e}")
                try:
                    self.clients.remove(client)
                    client.close()
                except:
                    pass
        
        return success
    
    def stop(self):
        """Stop the MT5 server"""
        self.is_running = False
        
        # Close all client connections
        for client in self.clients:
            try:
                client.close()
            except:
                pass
        self.clients.clear()
        
        # Close server socket
        if self.server_socket:
            try:
                self.server_socket.close()
            except:
                pass
        
        logger.info("MT5 Server stopped")