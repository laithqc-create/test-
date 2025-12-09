import { RequestHandler } from "express";

// Mock signals data
const mockSignals = [
  {
    id: "sig_1",
    symbol: "XAUUSD",
    action: "BUY" as const,
    price: 2050.5,
    channel: "Trading Signals Pro",
    status: "executed" as const,
    timestamp: new Date(Date.now() - 300000).toISOString(),
    lotSize: 0.5,
    entryTime: new Date(Date.now() - 300000).toLocaleTimeString(),
    profit: 125.5,
    profitPercent: 2.5,
    tp1: 2055,
    tp2: 2060,
    tp3: 2070,
    sl: 2045,
  },
  {
    id: "sig_2",
    symbol: "EURUSD",
    action: "SELL" as const,
    price: 1.085,
    channel: "Forex Signals",
    status: "executed" as const,
    timestamp: new Date(Date.now() - 600000).toISOString(),
    lotSize: 1.0,
    entryTime: new Date(Date.now() - 600000).toLocaleTimeString(),
    closeTime: new Date(Date.now() - 300000).toLocaleTimeString(),
    profit: 75.25,
    profitPercent: 1.75,
    tp1: 1.082,
    tp2: 1.08,
    sl: 1.088,
  },
  {
    id: "sig_3",
    symbol: "GBPUSD",
    action: "BUY" as const,
    price: 1.275,
    channel: "Crypto Trading Group",
    status: "pending" as const,
    timestamp: new Date(Date.now() - 60000).toISOString(),
    lotSize: 0.3,
    entryTime: new Date(Date.now() - 60000).toLocaleTimeString(),
    tp1: 1.277,
    tp2: 1.28,
    sl: 1.272,
  },
  {
    id: "sig_4",
    symbol: "USDJPY",
    action: "SELL" as const,
    price: 145.3,
    channel: "Trading Signals Pro",
    status: "executed" as const,
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    lotSize: 2.0,
    entryTime: new Date(Date.now() - 1800000).toLocaleTimeString(),
    closeTime: new Date(Date.now() - 600000).toLocaleTimeString(),
    profit: -50.0,
    profitPercent: -0.85,
    tp1: 145.0,
    tp2: 144.7,
    sl: 145.6,
  },
  {
    id: "sig_5",
    symbol: "XAUUSD",
    action: "SELL" as const,
    price: 2048.0,
    channel: "Forex Signals",
    status: "closed" as const,
    timestamp: new Date(Date.now() - 2400000).toISOString(),
    lotSize: 0.75,
    entryTime: new Date(Date.now() - 2400000).toLocaleTimeString(),
    closeTime: new Date(Date.now() - 1800000).toLocaleTimeString(),
    profit: 200.0,
    profitPercent: 4.1,
    tp1: 2040,
    tp2: 2035,
    sl: 2055,
  },
];

// Get all signals
export const handleListSignals: RequestHandler = async (req, res) => {
  try {
    res.json(mockSignals);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch signals" });
  }
};

// Get signals by channel
export const handleGetSignalsByChannel: RequestHandler = async (req, res) => {
  try {
    const { channel } = req.params;

    if (!channel) {
      res.status(400).json({ error: "Channel parameter required" });
      return;
    }

    const filtered = mockSignals.filter(
      (s) => s.channel.toLowerCase() === channel.toLowerCase(),
    );

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch signals" });
  }
};

// Get signals by status
export const handleGetSignalsByStatus: RequestHandler = async (req, res) => {
  try {
    const { status } = req.params;

    if (!status) {
      res.status(400).json({ error: "Status parameter required" });
      return;
    }

    const filtered = mockSignals.filter(
      (s) => s.status === status.toLowerCase(),
    );

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch signals" });
  }
};

// Get signal statistics
export const handleGetSignalStats: RequestHandler = async (req, res) => {
  try {
    const stats = {
      totalSignals: mockSignals.length,
      executed: mockSignals.filter((s) => s.status === "executed").length,
      pending: mockSignals.filter((s) => s.status === "pending").length,
      closed: mockSignals.filter((s) => s.status === "closed").length,
      failed: mockSignals.filter((s) => s.status === "failed").length,
      profitableCount: mockSignals.filter((s) => (s.profit ?? 0) > 0).length,
      totalProfit: mockSignals.reduce((sum, s) => sum + (s.profit ?? 0), 0),
      totalProfitPercent:
        mockSignals.reduce((sum, s) => sum + (s.profitPercent ?? 0), 0) /
        mockSignals.length,
      winRate:
        (mockSignals.filter((s) => (s.profit ?? 0) > 0).length /
          mockSignals.length) *
        100,
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch statistics" });
  }
};
