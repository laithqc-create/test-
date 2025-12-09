# Telegram Signal Copier - Integration Guide

## Overview

This application provides a modern web UI for the Telegram-to-MT5 signal copier system. The frontend communicates with your Python backend through Express API endpoints.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                 React Frontend (UI)                  │
│  ├─ Homepage (Landing & Feature Overview)           │
│  ├─ Trading Page (Multi-step Telegram Setup)        │
│  └─ Dashboard (Signal Monitoring & Stats)           │
└──────────────────┬──────────────────────────────────┘
                   │ HTTP/REST API
                   ▼
┌─────────────────────────────────────────────────────┐
│              Express Server (Node.js)               │
│  ├─ /api/telegram/* (Telegram Integration Routes)   │
│  ├─ /api/dashboard/* (Monitoring Routes)            │
│  └─ Proxies to Python Backend                       │
└──────────────────┬──────────────────────────────────┘
                   │ Process Spawn/Socket
                   ▼
┌─────────────────────────────────────────────────────┐
│           Python Backend (Telethon)                 │
│  ├─ Telegram Client Setup & Auth                    │
│  ├─ Channel/Group Monitoring                        │
│  ├─ Signal Parsing & Extraction                     │
│  └─ MT5 Socket Server Connection                    │
└─────────────────────────────────────────────────────┘
```

## Setup Instructions

### 1. Install Python Dependencies

First, ensure your Python environment has Telethon installed:

```bash
pip install telethon
```

### 2. Create Python Helper Scripts

The Express server expects the following Python scripts in a `python_backend/` directory in your project root.

#### Directory Structure

```
project_root/
├── python_backend/
│   ├── telegram_login.py
│   ├── telegram_verify.py
│   ├── telegram_channels.py
│   ├── telegram_monitor.py
│   ├── signal_parser.py
│   └── config.py
├── server/
├── client/
└── ...
```

### 3. Python Backend Implementation

#### `python_backend/config.py`

Store your Telegram API credentials:

```python
# Telegram API credentials (from your account at https://core.telegram.org/api/obtaining_api_id)
API_ID = 33321166
API_HASH = "93a065764ff625fb4dcdcb6eb1688dd6"

# MT5 Socket Server
MT5_HOST = "127.0.0.1"
MT5_PORT = 8899

# Session storage
SESSION_DIR = "telegram_sessions"
```

#### `python_backend/telegram_login.py`

Handles Telegram login initialization:

```python
#!/usr/bin/env python3
import sys
import asyncio
import json
from telethon import TelegramClient
from config import API_ID, API_HASH, SESSION_DIR

async def initiate_login(phone):
    """Initiate Telegram login with phone number"""
    session_name = f"{SESSION_DIR}/session_{phone.replace('+', '')}"
    client = TelegramClient(session_name, API_ID, API_HASH)
    
    try:
        await client.connect()
        
        if not await client.is_user_authorized():
            # Request code
            await client.send_code_request(phone)
            print(json.dumps({"status": "code_sent", "phone": phone}))
        else:
            print(json.dumps({"status": "already_authorized", "phone": phone}))
            
        await client.disconnect()
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    phone = sys.argv[1]
    asyncio.run(initiate_login(phone))
```

#### `python_backend/telegram_verify.py`

Handles OTP verification:

```python
#!/usr/bin/env python3
import sys
import asyncio
import json
from telethon import TelegramClient
from telethon.errors import SessionPasswordNeededError
from config import API_ID, API_HASH, SESSION_DIR

async def verify_otp(phone, code):
    """Verify OTP and complete login"""
    session_name = f"{SESSION_DIR}/session_{phone.replace('+', '')}"
    client = TelegramClient(session_name, API_ID, API_HASH)
    
    try:
        await client.connect()
        
        try:
            await client.sign_in(phone=phone, code=code)
            me = await client.get_me()
            print(json.dumps({
                "status": "authenticated",
                "user": me.first_name,
                "phone": phone
            }))
        except SessionPasswordNeededError:
            # Handle 2FA password needed
            print(json.dumps({"status": "password_needed"}))
            sys.exit(1)
        except Exception as e:
            print(json.dumps({"status": "error", "message": "Invalid OTP"}), 
                  file=sys.stderr)
            sys.exit(1)
        finally:
            await client.disconnect()
            
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    phone = sys.argv[1]
    code = sys.argv[2]
    asyncio.run(verify_otp(phone, code))
```

#### `python_backend/telegram_channels.py`

Extract channels and groups:

```python
#!/usr/bin/env python3
import sys
import asyncio
import json
from telethon import TelegramClient
from config import API_ID, API_HASH, SESSION_DIR

async def get_channels(phone):
    """Get all channels and groups for user"""
    session_name = f"{SESSION_DIR}/session_{phone.replace('+', '')}"
    client = TelegramClient(session_name, API_ID, API_HASH)
    
    try:
        await client.connect()
        
        if not await client.is_user_authorized():
            print(json.dumps({"status": "not_authorized"}), file=sys.stderr)
            sys.exit(1)
        
        channels = []
        async for dialog in client.iter_dialogs():
            if dialog.is_channel or dialog.is_group:
                channels.append({
                    "id": f"channel_{dialog.id}",
                    "name": dialog.name,
                    "type": "channel" if dialog.is_channel else "group",
                    "isActive": False,
                    "signalCount": 0
                })
        
        # Output as JSON array
        print(json.dumps(channels))
        
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}), file=sys.stderr)
        sys.exit(1)
    finally:
        await client.disconnect()

if __name__ == "__main__":
    phone = sys.argv[1]
    asyncio.run(get_channels(phone))
```

#### `python_backend/telegram_monitor.py`

Start monitoring channels:

```python
#!/usr/bin/env python3
import sys
import asyncio
import json
from telethon import TelegramClient, events
from config import API_ID, API_HASH, SESSION_DIR

async def monitor_channels(phone, channel_ids_json):
    """Start monitoring specified channels"""
    session_name = f"{SESSION_DIR}/session_{phone.replace('+', '')}"
    client = TelegramClient(session_name, API_ID, API_HASH)
    channel_ids = json.loads(channel_ids_json)
    
    try:
        await client.connect()
        
        if not await client.is_user_authorized():
            print(json.dumps({"status": "not_authorized"}), file=sys.stderr)
            sys.exit(1)
        
        @client.on(events.NewMessage())
        async def handler(event):
            chat = await event.get_chat()
            chat_id = f"channel_{chat.id}"
            
            if chat_id in channel_ids and event.message.text:
                # Parse and forward signal (see signal_parser.py)
                # For now, just log
                print(json.dumps({
                    "type": "signal",
                    "channel": chat.title,
                    "message": event.message.text[:100],
                    "timestamp": event.message.date.isoformat()
                }))
        
        print(json.dumps({"status": "monitoring", "channels": len(channel_ids)}))
        
        # Keep running
        await client.run_until_disconnected()
        
    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    phone = sys.argv[1]
    channel_ids_json = sys.argv[2]
    asyncio.run(monitor_channels(phone, channel_ids_json))
```

### 4. Environment Variables

Add to your `.env` file:

```bash
# API Configuration
TELEGRAM_API_ID=33321166
TELEGRAM_API_HASH=93a065764ff625fb4dcdcb6eb1688dd6

# MT5 Socket Server
MT5_HOST=127.0.0.1
MT5_PORT=8899

# Python Backend Path
PYTHON_BACKEND_PATH=./python_backend
```

## API Endpoints

### Telegram Authentication

#### POST `/api/telegram/initiate-login`
Initiates Telegram login process

Request:
```json
{
  "phone": "+1234567890"
}
```

Response:
```json
{
  "sessionId": "session_1234567890_abc123",
  "message": "OTP sent to Telegram",
  "phone": "+123****7890"
}
```

#### POST `/api/telegram/verify-otp`
Verifies OTP code

Request:
```json
{
  "sessionId": "session_1234567890_abc123",
  "otp": "12345"
}
```

Response:
```json
{
  "sessionId": "session_1234567890_abc123",
  "message": "Authentication successful",
  "authenticated": true
}
```

### Channel Management

#### GET `/api/telegram/channels?sessionId=...`
Gets list of user's channels and groups

Response:
```json
[
  {
    "id": "channel_123456",
    "name": "Trading Signals Pro",
    "type": "channel",
    "isActive": false,
    "signalCount": 0
  }
]
```

#### POST `/api/telegram/add-channels`
Adds channels to monitoring

Request:
```json
{
  "sessionId": "session_1234567890_abc123",
  "channelIds": ["channel_123", "channel_456"]
}
```

#### POST `/api/telegram/start-monitoring`
Starts monitoring a specific channel

Request:
```json
{
  "sessionId": "session_1234567890_abc123",
  "channelId": "channel_123"
}
```

#### POST `/api/telegram/stop-monitoring`
Stops monitoring a specific channel

Request:
```json
{
  "sessionId": "session_1234567890_abc123",
  "channelId": "channel_123"
}
```

#### DELETE `/api/telegram/remove-channel`
Removes a channel from monitoring

Request:
```json
{
  "sessionId": "session_1234567890_abc123",
  "channelId": "channel_123"
}
```

### Dashboard

#### GET `/api/dashboard/status`
Gets current system status and recent signals

Response:
```json
{
  "stats": {
    "activeChannels": 3,
    "totalSignals": 15,
    "executedSignals": 14,
    "failedSignals": 1
  },
  "signals": [
    {
      "id": "signal_1",
      "symbol": "XAUUSD",
      "action": "BUY",
      "channel": "Trading Signals Pro",
      "price": 2050.5,
      "timestamp": "2024-01-15T10:30:00Z",
      "status": "executed"
    }
  ]
}
```

## Deployment Notes

### Development

```bash
# Terminal 1: Start React + Express dev server
npm run dev

# Terminal 2: Run Python monitoring (optional, for full integration)
python python_backend/telegram_monitor.py "+1234567890" "[\"channel_123\"]"
```

### Production

1. Build the app:
```bash
npm run build
```

2. Deploy to hosting (Netlify, Vercel, etc.)

3. Ensure Python backend is deployed and accessible (could be separate service)

## Security Considerations

1. **Never commit `.env` with real credentials**
2. **Session files contain sensitive data** - store in secure location
3. **OTP codes** - transmitted via Telegram only, not stored
4. **MT5 credentials** - handle separately, not through this interface
5. **HTTPS only** in production for all API calls

## Troubleshooting

### "Failed to initiate login"
- Check `TELEGRAM_API_ID` and `TELEGRAM_API_HASH` are correct
- Ensure Python backend scripts are accessible
- Check logs in `python_backend/` directory

### "Session not found"
- Session may have expired (typically 30 minutes)
- User needs to re-authenticate
- Check session file exists in `SESSION_DIR`

### "Channel list empty"
- User hasn't joined any channels yet
- Try joining a test channel first
- Verify user permissions

## Integration with Your Python Code

The provided Express routes are designed to work with your existing Python SignalCopier and MT5SignalServer classes. You can either:

1. **Spawn Python processes** - Current implementation spawns Python scripts for each operation
2. **Python HTTP Server** - Create a separate Flask/FastAPI server that the Express server calls
3. **Direct process** - Run the main Python loop and communicate via IPC

## Next Steps

1. Create the `python_backend/` directory
2. Copy your existing Python code into it
3. Adapt it to output JSON responses
4. Run `npm run dev` to test the UI
5. Configure Python backend endpoint in environment variables
