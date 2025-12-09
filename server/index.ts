import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import {
  handleInitiateLogin,
  handleVerifyOtp,
  handleGetChannels,
  handleAddChannels,
  handleStartMonitoring,
  handleStopMonitoring,
  handleRemoveChannel,
  handleDashboardStatus,
} from "./routes/telegram";
import {
  handleListChannels,
  handlePlayChannel,
  handlePauseChannel,
  handleBulkPlay,
  handleBulkPause,
  handleBulkDelete,
  handleDeleteChannel,
} from "./routes/channels";
import {
  handleSaveParsingRules,
  handleGetParsingRules,
  handleSaveTradingRules,
  handleGetTradingRules,
} from "./routes/config";
import {
  handleListSignals,
  handleGetSignalsByChannel,
  handleGetSignalsByStatus,
  handleGetSignalStats,
} from "./routes/signals";
import {
  handleGetSystemStatus,
  handleUpdateSystemStatus,
} from "./routes/system";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Telegram API routes
  app.post("/api/telegram/initiate-login", handleInitiateLogin);
  app.post("/api/telegram/verify-otp", handleVerifyOtp);
  app.post("/api/telegram/save-session", (req, res) => {
    res.json({ message: "Session saved successfully" });
  });
  app.get("/api/telegram/channels", handleGetChannels);
  app.post("/api/telegram/add-channels", handleAddChannels);
  app.post("/api/telegram/start-monitoring", handleStartMonitoring);
  app.post("/api/telegram/stop-monitoring", handleStopMonitoring);
  app.delete("/api/telegram/remove-channel", handleRemoveChannel);

  // Channels API routes
  app.get("/api/channels/list", handleListChannels);
  app.post("/api/channels/play", handlePlayChannel);
  app.post("/api/channels/pause", handlePauseChannel);
  app.post("/api/channels/bulk-play", handleBulkPlay);
  app.post("/api/channels/bulk-pause", handleBulkPause);
  app.delete("/api/channels/bulk-delete", handleBulkDelete);
  app.delete("/api/channels/:channelId", handleDeleteChannel);

  // Parsing Rules API routes
  app.post("/api/parsing-rules/save", handleSaveParsingRules);
  app.get("/api/parsing-rules", handleGetParsingRules);

  // Trading Rules API routes
  app.post("/api/trading-rules/save", handleSaveTradingRules);
  app.get("/api/trading-rules", handleGetTradingRules);

  // Signals API routes
  app.get("/api/signals/list", handleListSignals);
  app.get("/api/signals/channel/:channel", handleGetSignalsByChannel);
  app.get("/api/signals/status/:status", handleGetSignalsByStatus);
  app.get("/api/signals/stats", handleGetSignalStats);

  // System status routes
  app.get("/api/system/status", handleGetSystemStatus);
  app.post("/api/system/status", handleUpdateSystemStatus);

  // Legacy dashboard routes
  app.get("/api/dashboard/status", handleDashboardStatus);

  return app;
}
