# API Integration Guide

## Overview

This document provides a comprehensive guide for integrating the SignalBot frontend with your Python backend. All API endpoints are fully documented with required parameters and expected responses.

## Base Configuration

### Environment Variables

Create a `.env` file in your project root:

```env
VITE_API_URL=http://localhost:8000/api
```

Or for production:

```env
VITE_API_URL=https://api.signalbot.com/api
```

## API Structure

All API calls are organized in `client/lib/api.ts` and grouped by feature:

- `authAPI` - Authentication
- `licenseAPI` - License management
- `telegramAPI` - Telegram integration
- `channelsAPI` - Channel management
- `parsingRulesAPI` - Signal parsing rules
- `tradingRulesAPI` - Trading configuration
- `signalsAPI` - Signal data
- `accountsAPI` - MT5/MT4 accounts
- `paymentAPI` - Payment processing
- `subscriptionAPI` - Subscription management
- `affiliateAPI` - Affiliate system
- `systemAPI` - System monitoring
- `analyticsAPI` - Analytics and reporting

## Authentication

### Login Flow

```typescript
import { authAPI } from "@/lib/api";

const handleLogin = async (email: string, password: string) => {
  try {
    const response = await authAPI.login({ email, password });
    // Expected response:
    // {
    //   token: "jwt_token_here",
    //   user: { id, email, firstName, lastName },
    //   subscription: { plan, status, expiresAt }
    // }
    localStorage.setItem("auth_token", response.token);
  } catch (error) {
    console.error("Login failed:", error);
  }
};
```

### Register Flow

```typescript
const handleRegister = async (data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) => {
  try {
    const response = await authAPI.register(data);
    // Expected response:
    // {
    //   token: "jwt_token_here",
    //   user: { id, email, firstName, lastName },
    //   message: "Account created successfully"
    // }
    localStorage.setItem("auth_token", response.token);
  } catch (error) {
    console.error("Registration failed:", error);
  }
};
```

## Telegram Integration

### Step 1: Initiate Login

```typescript
const handleTelegramLogin = async (phoneNumber: string) => {
  try {
    const response = await telegramAPI.initiateLogin(phoneNumber);
    // Expected response:
    // {
    //   sessionId: "session_id_here",
    //   message: "OTP sent to your Telegram account"
    // }
    setSessionId(response.sessionId);
  } catch (error) {
    console.error("Telegram login failed:", error);
  }
};
```

### Step 2: Verify OTP

```typescript
const handleOTPVerification = async (phoneNumber: string, otpCode: string) => {
  try {
    const response = await telegramAPI.verifyOTP(phoneNumber, otpCode);
    // Expected response:
    // {
    //   success: true,
    //   message: "Telegram account verified",
    //   userData: { phoneNumber, firstName, lastName, photoUrl }
    // }
    setTelegramConnected(true);
  } catch (error) {
    console.error("OTP verification failed:", error);
  }
};
```

### Step 3: Get Available Channels

```typescript
const loadChannels = async () => {
  try {
    const response = await telegramAPI.getChannels();
    // Expected response:
    // {
    //   channels: [
    //     {
    //       id: "channel_id",
    //       title: "Channel Name",
    //       username: "@channelname",
    //       isGroup: false,
    //       memberCount: 5000,
    //       photo: { smallFile: "...", bigFile: "..." }
    //     }
    //   ]
    // }
    setChannels(response.channels);
  } catch (error) {
    console.error("Failed to load channels:", error);
  }
};
```

## Channel Management

### Get User's Monitored Channels

```typescript
const loadMonitoredChannels = async () => {
  try {
    const response = await channelsAPI.getList();
    // Expected response:
    // {
    //   channels: [
    //     {
    //       id: "channel_id",
    //       telegramId: "telegram_id",
    //       name: "Trading Signals",
    //       username: "@tradingsignals",
    //       isMonitoring: true,
    //       createdAt: "2024-01-15T10:30:00Z"
    //     }
    //   ],
    //   totalCount: 5
    // }
    setChannels(response.channels);
  } catch (error) {
    console.error("Failed to load channels:", error);
  }
};
```

### Add Channel

```typescript
const handleAddChannel = async (channelData: {
  channelId: string;
  channelName: string;
  channelUsername?: string;
}) => {
  try {
    const response = await channelsAPI.create(channelData);
    // Expected response:
    // {
    //   id: "new_channel_id",
    //   name: "Trading Signals",
    //   isMonitoring: true,
    //   message: "Channel added successfully"
    // }
    setChannels([...channels, response]);
  } catch (error) {
    console.error("Failed to add channel:", error);
  }
};
```

## Parsing Rules Configuration

### Get Parsing Rules Config

```typescript
const loadParsingRules = async () => {
  try {
    const response = await parsingRulesAPI.getConfig();
    // Expected response:
    // {
    //   keywords: {
    //     buy: ["buy", "long", "入场", "شراء"],
    //     sell: ["sell", "short", "خروج"],
    //     stopLoss: ["sl", "stop loss"],
    //     takeProfit: ["tp", "take profit"]
    //   },
    //   symbols: [
    //     { symbol: "EURUSD", enabled: true },
    //     { symbol: "GBPUSD", enabled: true }
    //   ],
    //   ignoredPatterns: [
    //     "Forwarded from",
    //     "⚠️",
    //     "🚫"
    //   ],
    //   language: "en",
    //   caseInsensitive: true
    // }
    setParsingRules(response);
  } catch (error) {
    console.error("Failed to load parsing rules:", error);
  }
};
```

### Add Keyword

```typescript
const addKeyword = async (keyword: string, type: string, language?: string) => {
  try {
    const response = await parsingRulesAPI.addKeyword({
      keyword,
      type, // "buy", "sell", "stopLoss", "takeProfit"
      language, // optional: "en", "ar", "fr", etc.
    });
    // Expected response:
    // {
    //   id: "keyword_id",
    //   keyword: "شراء",
    //   type: "buy",
    //   language: "ar",
    //   message: "Keyword added successfully"
    // }
  } catch (error) {
    console.error("Failed to add keyword:", error);
  }
};
```

## Trading Rules Configuration

### Get Global Trading Rules

```typescript
const loadGlobalTradingRules = async () => {
  try {
    const response = await tradingRulesAPI.getGlobalConfig();
    // Expected response:
    // {
    //   lotSize: {
    //     mode: "manual", // or "auto"
    //     manualSize: 0.01,
    //     riskPercentage: 2
    //   },
    //   riskManagement: {
    //     trailingStop: { enabled: true, percentage: 5 },
    //     breakEven: { enabled: true, breakEvenPoints: 10 },
    //     partialClose: { enabled: true, percentages: [25, 50, 75] }
    //   },
    //   limits: {
    //     perTradeRisk: 50,
    //     perTradeProfit: 200,
    //     dailyDrawdown: 500,
    //     dailyProfitMax: 1000
    //   },
    //   filters: {
    //     newsFilter: { enabled: true, newsEvents: ["nfp"] }
    //   }
    // }
    setTradingRules(response);
  } catch (error) {
    console.error("Failed to load trading rules:", error);
  }
};
```

### Update Trading Rules

```typescript
const updateTradingRules = async (config: any) => {
  try {
    const response = await tradingRulesAPI.updateGlobalConfig(config);
    // Expected response:
    // {
    //   message: "Trading rules updated successfully",
    //   config: { ... }
    // }
    setTradingRules(response.config);
  } catch (error) {
    console.error("Failed to update trading rules:", error);
  }
};
```

## Signal Monitoring

### Get Live Signals

```typescript
const loadSignals = async () => {
  try {
    const response = await signalsAPI.getList({
      limit: 50,
      status: "pending", // or "executed", "skipped"
    });
    // Expected response:
    // {
    //   signals: [
    //     {
    //       id: "signal_id",
    //       channelId: "channel_id",
    //       channelName: "Trading Signals",
    //       symbol: "EURUSD",
    //       action: "BUY", // "BUY" or "SELL"
    //       entryPrice: 1.0850,
    //       stopLoss: 1.0800,
    //       takeProfits: [1.0900, 1.0950, 1.1000],
    //       message: "Buy EURUSD...",
    //       confidence: 0.95,
    //       status: "pending",
    //       createdAt: "2024-01-15T10:30:00Z",
    //       executedAt: null
    //     }
    //   ],
    //   totalCount: 150
    // }
    setSignals(response.signals);
  } catch (error) {
    console.error("Failed to load signals:", error);
  }
};
```

### Execute Signal

```typescript
const executeSignal = async (signalId: string) => {
  try {
    const response = await signalsAPI.executeSignal(signalId);
    // Expected response:
    // {
    //   signalId: "signal_id",
    //   status: "executed",
    //   tradeId: "trade_id",
    //   message: "Signal executed successfully",
    //   details: {
    //     orderNumber: "123456789",
    //     executionTime: "2024-01-15T10:30:45Z",
    //     actualEntryPrice: 1.0851
    //   }
    // }
  } catch (error) {
    console.error("Failed to execute signal:", error);
  }
};
```

## Payment Processing

### Create Checkout Session

```typescript
const createCheckout = async (planId: string, paymentMethod: string) => {
  try {
    const response = await paymentAPI.createCheckout({
      planId,
      paymentMethod, // "card", "usdt", "wallet"
      billingPeriod: "monthly",
    });
    // Expected response:
    // {
    //   sessionId: "session_id",
    //   planId: "plan_id",
    //   amount: 79,
    //   currency: "USD",
    //   paymentMethod: "card",
    //   expiresAt: "2024-01-15T11:30:00Z",
    //   paymentDetails: {
    //     // For USDT: wallet address
    //     // For Card: Stripe client secret
    //     // For Wallet: provider info
    //   }
    // }
    setCheckoutSession(response);
  } catch (error) {
    console.error("Failed to create checkout:", error);
  }
};
```

### Process Card Payment

```typescript
const processCardPayment = async (sessionId: string, cardData: any) => {
  try {
    const response = await paymentAPI.processCard({
      sessionId,
      ...cardData,
    });
    // Expected response:
    // {
    //   paymentId: "payment_id",
    //   status: "succeeded", // or "pending", "failed"
    //   amount: 79,
    //   message: "Payment processed successfully",
    //   subscriptionStartDate: "2024-01-15",
    //   subscriptionEndDate: "2024-02-15"
    // }
    navigateToSuccess();
  } catch (error) {
    console.error("Payment failed:", error);
  }
};
```

## Affiliate System

### Get Affiliate Profile

```typescript
const loadAffiliateProfile = async () => {
  try {
    const response = await affiliateAPI.getProfile();
    // Expected response:
    // {
    //   affiliateLink: "https://signalbot.com?ref=johndoe",
    //   commissionRate: 30,
    //   totalReferrals: 12,
    //   totalEarnings: 3600,
    //   pendingEarnings: 450,
    //   lastWithdrawal: "2024-01-01T10:30:00Z",
    //   bankAccount: { ... }
    // }
    setAffiliateData(response);
  } catch (error) {
    console.error("Failed to load affiliate profile:", error);
  }
};
```

### Get Referrals List

```typescript
const loadReferrals = async () => {
  try {
    const response = await affiliateAPI.getReferrals();
    // Expected response:
    // {
    //   referrals: [
    //     {
    //       id: "referral_id",
    //       name: "Ahmed Hassan",
    //       email: "ahmed@example.com",
    //       plan: "Professional",
    //       status: "active",
    //       joinDate: "2024-01-15",
    //       earnings: 300
    //     }
    //   ],
    //   totalCount: 12
    // }
    setReferrals(response.referrals);
  } catch (error) {
    console.error("Failed to load referrals:", error);
  }
};
```

## Error Handling

All API calls throw errors on non-2xx responses. Implement proper error handling:

```typescript
import { useToast } from "@/components/ui/use-toast";

const { toast } = useToast();

const safeApiCall = async (apiFunction: Promise<any>, errorMessage: string) => {
  try {
    return await apiFunction;
  } catch (error) {
    const message = error instanceof Error ? error.message : errorMessage;
    toast({
      title: "Error",
      description: message,
      variant: "destructive",
    });
    throw error;
  }
};
```

## Environment Setup

### Development

```bash
# Backend running on localhost:8000
VITE_API_URL=http://localhost:8000/api
```

### Production

```bash
# Backend running on your domain
VITE_API_URL=https://api.signalbot.com/api
```

## API Response Standards

All responses follow this structure:

### Success Response (200-299)

```json
{
  "data": {},
  "message": "Success message",
  "status": "success"
}
```

### Error Response (400-599)

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": {}
  },
  "status": "error"
}
```

## Authentication Headers

All requests include:

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

The JWT token is automatically added from `localStorage.auth_token`.

## Rate Limiting

- **Free Plan**: 100 requests/minute
- **Professional Plan**: 1000 requests/minute
- **Enterprise Plan**: Unlimited

Response headers include:

```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 950
X-RateLimit-Reset: 1705315800
```

## Testing API Endpoints

Use the provided mock API in `server/routes/` for development:

```bash
pnpm run dev
# Backend API available at http://localhost:8080/api
```

## Integration Checklist

- [ ] Set environment variables
- [ ] Implement authentication flows
- [ ] Connect Telegram integration
- [ ] Setup channel management
- [ ] Configure parsing rules
- [ ] Setup trading rules
- [ ] Implement signal handling
- [ ] Setup payment processing
- [ ] Configure affiliate system
- [ ] Test all endpoints
- [ ] Implement error handling
- [ ] Add loading states
- [ ] Add success notifications

## Support

For API-related questions, refer to:

- `client/lib/api.ts` - Complete API implementations
- Component examples in `client/pages/`
- This guide for integration patterns
