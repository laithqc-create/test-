# API Implementation Examples

This document provides practical examples of how to use the API service and custom hooks in your React components.

## Table of Contents

1. [Authentication Examples](#authentication-examples)
2. [Telegram Integration Examples](#telegram-integration-examples)
3. [Channel Management Examples](#channel-management-examples)
4. [Trading Rules Examples](#trading-rules-examples)
5. [Signal Monitoring Examples](#signal-monitoring-examples)
6. [Payment Examples](#payment-examples)
7. [Affiliate Examples](#affiliate-examples)

## Authentication Examples

### Login Component

```typescript
import { useAuth } from "@/hooks/useAPI";
import { useState } from "react";

export function LoginComponent() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      // Redirect to dashboard
      window.location.href = "/";
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
```

### Register Component

```typescript
import { useAuth } from "@/hooks/useAPI";
import { useState } from "react";

export function RegisterComponent() {
  const { register, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(formData);
      // Redirect to pricing
      window.location.href = "/pricing";
    } catch (error) {
      console.error("Registration failed:", error);
    }
  };

  return (
    <form onSubmit={handleRegister}>
      {/* Form fields */}
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Creating account..." : "Create Account"}
      </button>
    </form>
  );
}
```

## Telegram Integration Examples

### Telegram Login Flow

```typescript
import { useTelegram } from "@/hooks/useAPI";
import { useState } from "react";

export function TelegramLoginComponent() {
  const { initiateLogin, verifyOTP, isLoading } = useTelegram();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpCode, setOtpCode] = useState("");

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await initiateLogin(phoneNumber);
      setStep("otp");
    } catch (error) {
      console.error("Login initiation failed:", error);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await verifyOTP(phoneNumber, otpCode);
      // Proceed to next step
      setStep("phone");
    } catch (error) {
      console.error("OTP verification failed:", error);
    }
  };

  return (
    <div>
      {step === "phone" ? (
        <form onSubmit={handleInitiate}>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Enter your phone number"
            required
          />
          <button type="submit" disabled={isLoading}>
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify}>
          <input
            type="text"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="Enter OTP code"
            required
          />
          <button type="submit" disabled={isLoading}>
            Verify
          </button>
        </form>
      )}
    </div>
  );
}
```

### Select Channels Component

```typescript
import { useTelegram } from "@/hooks/useAPI";
import { useChannels } from "@/hooks/useAPI";
import { useEffect, useState } from "react";

export function SelectChannelsComponent() {
  const { getChannels, addChannel } = useTelegram();
  const { addChannel: saveChannel } = useChannels();
  const [availableChannels, setAvailableChannels] = useState([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);

  useEffect(() => {
    const loadChannels = async () => {
      try {
        const response = await getChannels();
        setAvailableChannels(response.channels || []);
      } catch (error) {
        console.error("Failed to load channels:", error);
      }
    };
    loadChannels();
  }, [getChannels]);

  const handleAddChannels = async () => {
    try {
      for (const channelId of selectedChannels) {
        const channel = availableChannels.find((c) => c.id === channelId);
        if (channel) {
          await saveChannel({
            channelId,
            channelName: channel.title,
            channelUsername: channel.username,
          });
        }
      }
      // Proceed to next step
    } catch (error) {
      console.error("Failed to add channels:", error);
    }
  };

  return (
    <div>
      <h3>Available Channels</h3>
      {availableChannels.map((channel) => (
        <label key={channel.id}>
          <input
            type="checkbox"
            checked={selectedChannels.includes(channel.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedChannels([...selectedChannels, channel.id]);
              } else {
                setSelectedChannels(
                  selectedChannels.filter((id) => id !== channel.id)
                );
              }
            }}
          />
          {channel.title}
        </label>
      ))}
      <button onClick={handleAddChannels}>Add Channels</button>
    </div>
  );
}
```

## Channel Management Examples

### Channels List Component

```typescript
import { useChannels } from "@/hooks/useAPI";
import { useState } from "react";

export function ChannelsListComponent() {
  const { channels, isLoading, removeChannel, toggleMonitoring } = useChannels();

  if (isLoading) return <div>Loading channels...</div>;

  return (
    <div>
      <h2>Your Channels</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((channel) => (
            <tr key={channel.id}>
              <td>{channel.name}</td>
              <td>@{channel.username}</td>
              <td>
                <button
                  onClick={() =>
                    toggleMonitoring(channel.id, !channel.isMonitoring)
                  }
                >
                  {channel.isMonitoring ? "Stop" : "Start"}
                </button>
              </td>
              <td>
                <button onClick={() => removeChannel(channel.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## Trading Rules Examples

### Trading Rules Configuration Component

```typescript
import { useTradingRules } from "@/hooks/useAPI";
import { useState, useEffect } from "react";

export function TradingRulesComponent() {
  const { rules, isLoading, updateRules } = useTradingRules();
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (rules) {
      setFormData(rules);
    }
  }, [rules]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateRules(formData);
    } catch (error) {
      console.error("Failed to update rules:", error);
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <form onSubmit={handleUpdate}>
      <div>
        <label>Lot Size Mode</label>
        <select
          value={formData?.lotSize?.mode || "manual"}
          onChange={(e) =>
            setFormData({
              ...formData,
              lotSize: { ...formData?.lotSize, mode: e.target.value },
            })
          }
        >
          <option value="manual">Manual</option>
          <option value="auto">Auto Risk Based</option>
        </select>
      </div>

      <div>
        <label>Daily Drawdown Limit</label>
        <input
          type="number"
          value={formData?.limits?.dailyDrawdown || 0}
          onChange={(e) =>
            setFormData({
              ...formData,
              limits: {
                ...formData?.limits,
                dailyDrawdown: parseFloat(e.target.value),
              },
            })
          }
        />
      </div>

      <button type="submit">Save Rules</button>
    </form>
  );
}
```

## Signal Monitoring Examples

### Live Signals Component

```typescript
import { useSignals } from "@/hooks/useAPI";

export function LiveSignalsComponent() {
  const { signals, isLoading, executeSignal } = useSignals();

  if (isLoading) return <div>Loading signals...</div>;

  return (
    <div>
      <h2>Live Signals</h2>
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Action</th>
            <th>Entry Price</th>
            <th>Stop Loss</th>
            <th>Take Profit</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {signals.map((signal) => (
            <tr key={signal.id}>
              <td>{signal.symbol}</td>
              <td>{signal.action}</td>
              <td>{signal.entryPrice}</td>
              <td>{signal.stopLoss}</td>
              <td>{signal.takeProfits?.join(", ")}</td>
              <td>{signal.status}</td>
              <td>
                {signal.status === "pending" && (
                  <button onClick={() => executeSignal(signal.id)}>
                    Execute
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## Payment Examples

### Checkout Component

```typescript
import { usePayment } from "@/hooks/useAPI";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function CheckoutComponent({ planId }: { planId: string }) {
  const { createCheckout, processCard, isLoading } = usePayment();
  const [paymentMethod, setPaymentMethod] = useState<"card" | "usdt" | "wallet">(
    "card"
  );
  const [cardData, setCardData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    billingAddress: "",
  });
  const navigate = useNavigate();

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const checkoutResponse = await createCheckout({
        planId,
        paymentMethod,
        billingPeriod: "monthly",
      });

      if (paymentMethod === "card") {
        await processCard({
          sessionId: checkoutResponse.sessionId,
          ...cardData,
        });
      }

      navigate("/payment-success");
    } catch (error) {
      console.error("Checkout failed:", error);
    }
  };

  return (
    <form onSubmit={handleCheckout}>
      <div>
        <label>Payment Method</label>
        <select
          value={paymentMethod}
          onChange={(e) =>
            setPaymentMethod(e.target.value as "card" | "usdt" | "wallet")
          }
        >
          <option value="card">Credit Card</option>
          <option value="usdt">USDT</option>
          <option value="wallet">Mobile Wallet</option>
        </select>
      </div>

      {paymentMethod === "card" && (
        <>
          <input
            type="text"
            placeholder="Cardholder Name"
            value={cardData.cardholderName}
            onChange={(e) =>
              setCardData({ ...cardData, cardholderName: e.target.value })
            }
            required
          />
          <input
            type="text"
            placeholder="Card Number"
            value={cardData.cardNumber}
            onChange={(e) =>
              setCardData({ ...cardData, cardNumber: e.target.value })
            }
            required
          />
          <input
            type="text"
            placeholder="MM/YY"
            value={cardData.expiryDate}
            onChange={(e) =>
              setCardData({ ...cardData, expiryDate: e.target.value })
            }
            required
          />
          <input
            type="text"
            placeholder="CVV"
            value={cardData.cvv}
            onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Billing Address"
            value={cardData.billingAddress}
            onChange={(e) =>
              setCardData({ ...cardData, billingAddress: e.target.value })
            }
            required
          />
        </>
      )}

      <button type="submit" disabled={isLoading}>
        {isLoading ? "Processing..." : "Complete Purchase"}
      </button>
    </form>
  );
}
```

## Affiliate Examples

### Affiliate Dashboard Component

```typescript
import { useAffiliate } from "@/hooks/useAPI";
import { useState } from "react";

export function AffiliateComponent() {
  const { profile, referrals, isLoading, requestWithdrawal } = useAffiliate();
  const [withdrawalAmount, setWithdrawalAmount] = useState("");

  const handleWithdrawal = async () => {
    try {
      await requestWithdrawal(parseFloat(withdrawalAmount));
      setWithdrawalAmount("");
    } catch (error) {
      console.error("Withdrawal failed:", error);
    }
  };

  if (isLoading) return <div>Loading affiliate data...</div>;

  return (
    <div>
      <h2>Affiliate Dashboard</h2>

      <div>
        <h3>Your Stats</h3>
        <p>Commission Rate: {profile?.commissionRate}%</p>
        <p>Total Referrals: {profile?.totalReferrals}</p>
        <p>Total Earnings: ${profile?.totalEarnings}</p>
        <p>Pending Earnings: ${profile?.pendingEarnings}</p>
      </div>

      <div>
        <h3>Your Affiliate Link</h3>
        <input type="text" value={profile?.affiliateLink} readOnly />
      </div>

      <div>
        <h3>Referrals</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Earnings</th>
            </tr>
          </thead>
          <tbody>
            {referrals?.map((referral) => (
              <tr key={referral.id}>
                <td>{referral.name}</td>
                <td>{referral.email}</td>
                <td>{referral.plan}</td>
                <td>{referral.status}</td>
                <td>${referral.earnings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h3>Withdraw Earnings</h3>
        <input
          type="number"
          value={withdrawalAmount}
          onChange={(e) => setWithdrawalAmount(e.target.value)}
          placeholder="Amount to withdraw"
        />
        <button
          onClick={handleWithdrawal}
          disabled={parseFloat(withdrawalAmount) < 50}
        >
          Request Withdrawal
        </button>
      </div>
    </div>
  );
}
```

## Best Practices

### 1. Error Handling

```typescript
const { toast } = useToast();

try {
  const response = await API.telegramAPI.initiateLogin(phoneNumber);
} catch (error) {
  const message = error instanceof Error ? error.message : "An error occurred";
  toast({
    title: "Error",
    description: message,
    variant: "destructive",
  });
}
```

### 2. Loading States

```typescript
export function MyComponent() {
  const { data, loading } = useAsync(() => API.channelsAPI.getList());

  return (
    <div>
      {loading ? (
        <Spinner />
      ) : (
        <div>{data?.channels?.length} channels found</div>
      )}
    </div>
  );
}
```

### 3. Polling for Real-time Data

```typescript
export function RealTimeComponent() {
  const { signals, loadSignals } = useSignals();

  useEffect(() => {
    const interval = setInterval(() => {
      loadSignals();
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [loadSignals]);

  return <div>{signals.length} signals</div>;
}
```

## Testing API Calls

Use the provided mock API responses to test components without a backend:

```typescript
// client/lib/api.ts provides all the functions
// They'll automatically use VITE_API_URL environment variable

// In development, they'll call http://localhost:8000/api
// In production, they'll call https://api.signalbot.com/api
```

## Debugging

Enable console logging for API calls:

```typescript
// Add to your api.ts file for debugging
const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  console.log(`API Call: ${endpoint}`, options);
  // ... rest of function
};
```
