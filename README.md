# SignalBot - Telegram to MT5 Signal Copier

A modern web application for automatically copying trading signals from Telegram channels to MetaTrader 5 (MT5). The system monitors specified Telegram channels for trading signals, extracts relevant information (symbol, action, price), and automatically forwards them to MT5 for execution.

## Features

✨ **Modern Web UI** - Beautiful, responsive interface for signal management
📱 **Telegram Integration** - Connect via phone number with OTP verification  
🎯 **Smart Signal Parsing** - Automatically detect BUY/SELL signals with symbols and prices
📡 **MT5 Integration** - Seamless connection to MetaTrader 5 for trade execution
📊 **Real-time Dashboard** - Monitor active channels and signal statistics
🔒 **Secure** - Credentials never stored on servers, encrypted communication

## Quick Start

### Prerequisites

- Node.js 16+ 
- Python 3.8+
- pnpm or npm

### Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The app will be available at `http://localhost:5173`

### Configuration

1. Create a `.env` file with Telegram credentials:

```bash
# Get these from https://core.telegram.org/api/obtaining_api_id
TELEGRAM_API_ID=your_api_id
TELEGRAM_API_HASH=your_api_hash

# MT5 Connection
MT5_HOST=127.0.0.1
MT5_PORT=8899
```

2. Set up Python backend (see [TELEGRAM_INTEGRATION.md](./TELEGRAM_INTEGRATION.md))

## App Structure

```
SignalBot
├─ Home
│  └─ Landing page with feature overview
│  └─ Call-to-action buttons
│
├─ Trading
│  ├─ Step 1: Phone number entry
│  ├─ Step 2: OTP verification
│  ├─ Step 3: Channel selection
│  └─ Step 4: Active monitoring
│
└─ Dashboard
   ├─ Statistics (active channels, signals, execution rate)
   └─ Recent signals with status
```

## Usage

### Step 1: Connect Telegram Account

1. Navigate to **Trading** tab
2. Enter your Telegram phone number (with country code, e.g., +1234567890)
3. Click **Send OTP Code**
4. Check your Telegram chat for the OTP code
5. Enter the code and click **Verify OTP**

### Step 2: Select Channels

1. After verification, you'll see all your Telegram channels and groups
2. Select the channels you want to monitor for trading signals
3. Click **Add Selected Channels**

### Step 3: Monitor Signals

1. Your selected channels are now being monitored
2. View the **Dashboard** to see:
   - Active monitoring channels
   - Total signals detected
   - Successfully executed signals
   - Failed signals
3. Toggle channels on/off anytime
4. Remove channels you no longer want to monitor

### Step 4: View Signals

The dashboard shows all detected trading signals with:
- Symbol (XAUUSD, EURUSD, etc.)
- Action (BUY or SELL)
- Entry price
- Source channel
- Execution status

## Supported Trading Instruments

### Forex Pairs
- EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, NZDUSD, GBPJPY

### Commodities
- XAUUSD (Gold)
- XTIUSD (Oil)

### Indices
- NAS100 (Nasdaq)
- SPX500 (S&P 500)
- DJI30 (Dow Jones)
- US30
- UK100
- GER30 (DAX)
- JP225 (Nikkei)

### Cryptocurrencies
- BTCUSD
- ETHUSD

## Signal Format

The system automatically detects signals in the format:

```
BUY XAUUSD @ 2050.5
SELL EURUSD @ 1.0850
LONG GOLD
SHORT OIL
```

Supported keywords: BUY, SELL, LONG, SHORT

## API Endpoints

### Telegram Operations
- `POST /api/telegram/initiate-login` - Start login process
- `POST /api/telegram/verify-otp` - Verify OTP code
- `GET /api/telegram/channels` - List available channels
- `POST /api/telegram/add-channels` - Add channels to monitoring
- `POST /api/telegram/start-monitoring` - Start monitoring channel
- `POST /api/telegram/stop-monitoring` - Stop monitoring channel
- `DELETE /api/telegram/remove-channel` - Remove channel

### Dashboard
- `GET /api/dashboard/status` - Get system status and recent signals

For detailed API documentation, see [TELEGRAM_INTEGRATION.md](./TELEGRAM_INTEGRATION.md)

## Development

### Project Structure

```
project/
├── client/
│  ├── pages/
│  │  ├── Index.tsx          # Homepage
│  │  ├── Trading.tsx        # Trading setup
│  │  ├── Dashboard.tsx      # Signal dashboard
│  │  └── NotFound.tsx       # 404 page
│  ├── components/
│  │  ├── Layout.tsx         # Sidebar layout
│  │  └── LoadingSpinner.tsx
│  ├── lib/
│  │  └── utils.ts          # Utility functions
│  ├── App.tsx              # App routing
│  └── global.css           # Global styles
│
├── server/
│  ├── routes/
│  │  ├── telegram.ts       # Telegram API routes
│  │  └── demo.ts          # Demo endpoint
│  └── index.ts            # Server setup
│
└── python_backend/
   ├── telegram_login.py    # Login handler
   ├── telegram_verify.py   # OTP verification
   ├── telegram_channels.py # Channel extraction
   ├── telegram_monitor.py  # Monitoring loop
   └── config.py           # Configuration
```

### Available Scripts

```bash
pnpm dev         # Start dev server
pnpm build       # Build for production
pnpm start       # Start production server
pnpm typecheck   # Run TypeScript checks
pnpm test        # Run tests
```

## Tech Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- TailwindCSS 3
- React Router 6
- Lucide Icons
- Radix UI Components

**Backend:**
- Express.js
- Node.js
- Socket.js (for MT5 communication)

**External Integration:**
- Telethon (Python) - Telegram client
- MetaTrader 5 - Trade execution

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers supported with responsive design

## Security

- No credentials stored on servers
- OTP codes transmitted only via Telegram
- Secure socket connections for MT5
- Session-based authentication
- HTTPS required in production

## Troubleshooting

### OTP not received
- Ensure you're using the same phone number as your Telegram account
- Check your Telegram "Other Chats" or "Saved Messages" for the code
- Wait 30 seconds before requesting a new code

### No channels showing
- Make sure you've joined some channels/groups on Telegram first
- Only channels and groups you're a member of will appear
- Try joining a test channel and try again

### Signals not executing
- Verify MT5 is running and connected to the server
- Check MT5 account has sufficient balance
- Review signal format in source messages

### Connection errors
- Check Python backend is running
- Verify `.env` file configuration
- Check network connectivity
- Review browser console for detailed errors

## Roadmap

- [ ] Advanced signal filtering options
- [ ] Custom signal patterns
- [ ] Risk management (position sizing, stop loss)
- [ ] Multi-account support
- [ ] Signal history and analytics
- [ ] Telegram alerts for executions
- [ ] Performance metrics
- [ ] Mobile app version

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For integration issues or questions about the Python backend setup, see [TELEGRAM_INTEGRATION.md](./TELEGRAM_INTEGRATION.md)

For platform or deployment support, visit [Builder.io Docs](https://www.builder.io/c/docs/projects)

## Disclaimer

This system is provided for educational and personal use. Trading signals are not financial advice. Always conduct your own research and verify signals before executing trades. Use at your own risk.
