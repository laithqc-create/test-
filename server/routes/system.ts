import { RequestHandler } from "express";

// Mock system status
let systemStatus = {
  telegram: "connected" as const,
  mt5: "connected" as const,
  pythonBackend: "online" as const,
  lastCheck: new Date().toISOString(),
};

// Get system status
export const handleGetSystemStatus: RequestHandler = async (req, res) => {
  try {
    // Update last check time
    systemStatus.lastCheck = new Date().toISOString();

    res.json(systemStatus);
  } catch (error) {
    res.status(500).json({ error: "Failed to get system status" });
  }
};

// Update system status (for testing)
export const handleUpdateSystemStatus: RequestHandler = async (req, res) => {
  try {
    const { telegram, mt5, pythonBackend } = req.body;

    if (telegram) systemStatus.telegram = telegram;
    if (mt5) systemStatus.mt5 = mt5;
    if (pythonBackend) systemStatus.pythonBackend = pythonBackend;
    systemStatus.lastCheck = new Date().toISOString();

    res.json({
      message: "System status updated",
      status: systemStatus,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update system status" });
  }
};
