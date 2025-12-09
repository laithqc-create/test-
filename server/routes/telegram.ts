import { RequestHandler } from "express";
import { spawn } from "child_process";
import * as path from "path";
import * as fs from "fs";

// Store active sessions
const sessions: Record<
  string,
  {
    phone: string;
    sessionId: string;
    channels: any[];
    activeChannels: Set<string>;
    pythonProcess?: any;
  }
> = {};

// Generate unique session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Initiate Telegram login
export const handleInitiateLogin: RequestHandler = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      res.status(400).json({ error: "Phone number required" });
      return;
    }

    const sessionId = generateSessionId();

    // Store session
    sessions[sessionId] = {
      phone,
      sessionId,
      channels: [],
      activeChannels: new Set(),
    };

    // In a production setup, you would call your Python backend here
    // For now, we'll prepare the session for OTP verification
    // Example: spawn Python process to initiate login
    try {
      const pythonPath = path.join(process.cwd(), "python_backend");
      // Note: This assumes you have a Python script that handles Telegram login
      // The Python script should output JSON with status
      const pythonScript = path.join(pythonPath, "telegram_login.py");

      if (fs.existsSync(pythonScript)) {
        const pythonProcess = spawn("python", [pythonScript, phone], {
          cwd: pythonPath,
        });

        let output = "";
        pythonProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        pythonProcess.on("close", (code) => {
          if (code === 0) {
            sessions[sessionId].pythonProcess = pythonProcess;
            res.json({
              sessionId,
              message: "OTP sent to Telegram",
              phone: phone.replace(/\d(?=\d{3})/g, "*"), // Mask phone
            });
          } else {
            delete sessions[sessionId];
            res.status(500).json({
              error: "Failed to initiate Telegram login",
            });
          }
        });
      } else {
        // For development without Python backend, simulate the response
        res.json({
          sessionId,
          message: "OTP sent to Telegram (development mode)",
          phone: phone.replace(/\d(?=\d{3})/g, "*"),
        });
      }
    } catch (error) {
      delete sessions[sessionId];
      res.status(500).json({
        error: "Failed to initiate login",
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Verify OTP
export const handleVerifyOtp: RequestHandler = async (req, res) => {
  try {
    const { sessionId, otp } = req.body;

    if (!sessionId || !otp) {
      res.status(400).json({ error: "Session ID and OTP required" });
      return;
    }

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    try {
      const pythonPath = path.join(process.cwd(), "python_backend");
      const pythonScript = path.join(pythonPath, "telegram_verify.py");

      if (fs.existsSync(pythonScript)) {
        const pythonProcess = spawn(
          "python",
          [pythonScript, session.phone, otp],
          { cwd: pythonPath }
        );

        let output = "";
        let error = "";

        pythonProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        pythonProcess.stderr.on("data", (data) => {
          error += data.toString();
        });

        pythonProcess.on("close", (code) => {
          if (code === 0) {
            session.pythonProcess = pythonProcess;
            res.json({
              sessionId,
              message: "Authentication successful",
              authenticated: true,
            });
          } else {
            res.status(401).json({
              error: "Invalid OTP or authentication failed",
              details: error,
            });
          }
        });
      } else {
        // For development, simulate successful authentication
        res.json({
          sessionId,
          message: "Authentication successful (development mode)",
          authenticated: true,
        });
      }
    } catch (error) {
      res.status(500).json({
        error: "Failed to verify OTP",
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get channels/groups
export const handleGetChannels: RequestHandler = async (req, res) => {
  try {
    const { sessionId } = req.query;

    if (!sessionId || typeof sessionId !== "string") {
      res.status(400).json({ error: "Session ID required" });
      return;
    }

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    try {
      const pythonPath = path.join(process.cwd(), "python_backend");
      const pythonScript = path.join(pythonPath, "telegram_channels.py");

      if (fs.existsSync(pythonScript)) {
        const pythonProcess = spawn("python", [pythonScript, session.phone], {
          cwd: pythonPath,
        });

        let output = "";

        pythonProcess.stdout.on("data", (data) => {
          output += data.toString();
        });

        pythonProcess.on("close", (code) => {
          if (code === 0) {
            try {
              const channels = JSON.parse(output);
              session.channels = channels;
              res.json(channels);
            } catch {
              res.status(500).json({ error: "Failed to parse channels" });
            }
          } else {
            res.status(500).json({
              error: "Failed to fetch channels",
            });
          }
        });
      } else {
        // For development, return sample channels
        const sampleChannels = [
          {
            id: "channel_1",
            name: "Trading Signals Pro",
            type: "channel",
            isActive: false,
            signalCount: 0,
          },
          {
            id: "channel_2",
            name: "Crypto Trading Group",
            type: "group",
            isActive: false,
            signalCount: 0,
          },
          {
            id: "channel_3",
            name: "Forex Signals",
            type: "channel",
            isActive: false,
            signalCount: 0,
          },
        ];
        res.json(sampleChannels);
      }
    } catch (error) {
      res.status(500).json({
        error: "Failed to fetch channels",
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Add channels to monitoring
export const handleAddChannels: RequestHandler = async (req, res) => {
  try {
    const { sessionId, channelIds } = req.body;

    if (!sessionId || !channelIds) {
      res.status(400).json({ error: "Session ID and channel IDs required" });
      return;
    }

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    // Add channels to active set
    channelIds.forEach((id: string) => {
      session.activeChannels.add(id);
    });

    try {
      const pythonPath = path.join(process.cwd(), "python_backend");
      const pythonScript = path.join(pythonPath, "telegram_monitor.py");

      if (fs.existsSync(pythonScript)) {
        const pythonProcess = spawn(
          "python",
          [pythonScript, session.phone, JSON.stringify(channelIds)],
          { cwd: pythonPath }
        );

        pythonProcess.on("close", (code) => {
          if (code === 0) {
            res.json({
              message: "Channels added successfully",
              channelsCount: channelIds.length,
            });
          } else {
            res.status(500).json({
              error: "Failed to add channels",
            });
          }
        });
      } else {
        // For development, simulate adding channels
        res.json({
          message: "Channels added successfully (development mode)",
          channelsCount: channelIds.length,
        });
      }
    } catch (error) {
      res.status(500).json({
        error: "Failed to add channels",
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Start monitoring a channel
export const handleStartMonitoring: RequestHandler = async (req, res) => {
  try {
    const { sessionId, channelId } = req.body;

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    session.activeChannels.add(channelId);

    res.json({
      message: "Monitoring started",
      channelId,
      isActive: true,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Stop monitoring a channel
export const handleStopMonitoring: RequestHandler = async (req, res) => {
  try {
    const { sessionId, channelId } = req.body;

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    session.activeChannels.delete(channelId);

    res.json({
      message: "Monitoring stopped",
      channelId,
      isActive: false,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Remove channel
export const handleRemoveChannel: RequestHandler = async (req, res) => {
  try {
    const { sessionId, channelId } = req.body;

    const session = sessions[sessionId];
    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    session.activeChannels.delete(channelId);
    session.channels = session.channels.filter((c: any) => c.id !== channelId);

    res.json({
      message: "Channel removed successfully",
      channelId,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get dashboard status
export const handleDashboardStatus: RequestHandler = async (req, res) => {
  try {
    // In production, aggregate data from all sessions and the Python backend
    const stats = {
      activeChannels: 0,
      totalSignals: 0,
      executedSignals: 0,
      failedSignals: 0,
    };

    let totalActive = 0;
    Object.values(sessions).forEach((session) => {
      totalActive += session.activeChannels.size;
    });

    stats.activeChannels = totalActive;

    // Sample signals for development
    const sampleSignals = [
      {
        id: "signal_1",
        symbol: "XAUUSD",
        action: "BUY" as const,
        channel: "Trading Signals Pro",
        price: 2050.5,
        timestamp: new Date().toISOString(),
        status: "executed" as const,
      },
      {
        id: "signal_2",
        symbol: "EURUSD",
        action: "SELL" as const,
        channel: "Crypto Trading Group",
        price: 1.0850,
        timestamp: new Date(Date.now() - 300000).toISOString(),
        status: "executed" as const,
      },
    ];

    stats.totalSignals = sampleSignals.length;
    stats.executedSignals = sampleSignals.filter(
      (s) => s.status === "executed"
    ).length;
    stats.failedSignals = sampleSignals.filter(
      (s) => s.status === "failed"
    ).length;

    res.json({
      stats,
      signals: sampleSignals,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};
