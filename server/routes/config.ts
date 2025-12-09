import { RequestHandler } from "express";

// Mock storage for parsing rules
let parsingRulesStorage: any = {
  keywords: [
    { id: "1", text: "BUY", type: "buy", language: "en" },
    { id: "2", text: "SELL", type: "sell", language: "en" },
    { id: "3", text: "LONG", type: "long", language: "en" },
    { id: "4", text: "SHORT", type: "short", language: "en" },
  ],
  symbols: [
    { id: "1", text: "XAUUSD", enabled: true },
    { id: "2", text: "EURUSD", enabled: true },
    { id: "3", text: "GBPUSD", enabled: false },
  ],
  tpOptions: ["TP1", "TP2", "TP3", "All"],
  ignoreRules: ["Forwarded from", "No SL"],
};

// Mock storage for trading rules
let tradingRulesStorage: any = {
  global: {
    lotSize: { mode: "manual", manual: 0.1, autoRiskPercent: 2 },
    trailingStopLoss: { enabled: false, percentage: 10 },
    breakEven: { enabled: true, threshold: 1.5 },
    perTrade: { riskPercent: 2, profitTarget: 100 },
    drawdown: {
      dailyMaxPercent: 5,
      monthlyMaxPercent: 15,
      resetTime: "market-close",
    },
    dailyProfit: { maxPercent: 10 },
    partialClose: { enabled: true, percentagePerTP: 50 },
    newsFilter: { enabled: false, packageRequired: "Professional+" },
  },
  perChannel: {},
};

// Save parsing rules
export const handleSaveParsingRules: RequestHandler = async (req, res) => {
  try {
    const config = req.body;

    if (!config || typeof config !== "object") {
      res.status(400).json({ error: "Invalid parsing rules configuration" });
      return;
    }

    parsingRulesStorage = config;

    res.json({
      message: "Parsing rules saved successfully",
      config,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to save parsing rules" });
  }
};

// Get parsing rules
export const handleGetParsingRules: RequestHandler = async (req, res) => {
  try {
    res.json(parsingRulesStorage);
  } catch (error) {
    res.status(500).json({ error: "Failed to get parsing rules" });
  }
};

// Save trading rules
export const handleSaveTradingRules: RequestHandler = async (req, res) => {
  try {
    const { global: globalRules, perChannel } = req.body;

    if (!globalRules || typeof globalRules !== "object") {
      res.status(400).json({ error: "Invalid trading rules configuration" });
      return;
    }

    tradingRulesStorage = {
      global: globalRules,
      perChannel: perChannel || {},
    };

    res.json({
      message: "Trading rules saved successfully",
      config: tradingRulesStorage,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to save trading rules" });
  }
};

// Get trading rules
export const handleGetTradingRules: RequestHandler = async (req, res) => {
  try {
    res.json(tradingRulesStorage);
  } catch (error) {
    res.status(500).json({ error: "Failed to get trading rules" });
  }
};
