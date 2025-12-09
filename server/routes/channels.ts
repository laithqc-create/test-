import { RequestHandler } from "express";

// Mock data storage
const mockChannels = [
  {
    id: "ch_1",
    name: "Trading Signals Pro",
    type: "channel",
    isActive: true,
    signalCount: 42,
    membersCount: 2500,
    lastSignal: "2 mins ago",
  },
  {
    id: "ch_2",
    name: "Crypto Trading Group",
    type: "group",
    isActive: false,
    signalCount: 18,
    membersCount: 150,
    lastSignal: "15 mins ago",
  },
  {
    id: "ch_3",
    name: "Forex Signals",
    type: "channel",
    isActive: true,
    signalCount: 156,
    membersCount: 5200,
    lastSignal: "30 secs ago",
  },
];

export const handleListChannels: RequestHandler = async (req, res) => {
  try {
    res.json(mockChannels);
  } catch (error) {
    res.status(500).json({ error: "Failed to list channels" });
  }
};

export const handlePlayChannel: RequestHandler = async (req, res) => {
  try {
    const { channelId } = req.body;

    if (!channelId) {
      res.status(400).json({ error: "Channel ID required" });
      return;
    }

    const channel = mockChannels.find((c) => c.id === channelId);
    if (channel) {
      channel.isActive = true;
    }

    res.json({
      message: "Channel monitoring started",
      channelId,
      isActive: true,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to start monitoring" });
  }
};

export const handlePauseChannel: RequestHandler = async (req, res) => {
  try {
    const { channelId } = req.body;

    if (!channelId) {
      res.status(400).json({ error: "Channel ID required" });
      return;
    }

    const channel = mockChannels.find((c) => c.id === channelId);
    if (channel) {
      channel.isActive = false;
    }

    res.json({
      message: "Channel monitoring paused",
      channelId,
      isActive: false,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to pause monitoring" });
  }
};

export const handleBulkPlay: RequestHandler = async (req, res) => {
  try {
    const { channelIds } = req.body;

    if (!Array.isArray(channelIds)) {
      res.status(400).json({ error: "Channel IDs array required" });
      return;
    }

    channelIds.forEach((id: string) => {
      const channel = mockChannels.find((c) => c.id === id);
      if (channel) {
        channel.isActive = true;
      }
    });

    res.json({
      message: `Started monitoring ${channelIds.length} channels`,
      count: channelIds.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to start monitoring" });
  }
};

export const handleBulkPause: RequestHandler = async (req, res) => {
  try {
    const { channelIds } = req.body;

    if (!Array.isArray(channelIds)) {
      res.status(400).json({ error: "Channel IDs array required" });
      return;
    }

    channelIds.forEach((id: string) => {
      const channel = mockChannels.find((c) => c.id === id);
      if (channel) {
        channel.isActive = false;
      }
    });

    res.json({
      message: `Paused monitoring ${channelIds.length} channels`,
      count: channelIds.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to pause monitoring" });
  }
};

export const handleBulkDelete: RequestHandler = async (req, res) => {
  try {
    const { channelIds } = req.body;

    if (!Array.isArray(channelIds)) {
      res.status(400).json({ error: "Channel IDs array required" });
      return;
    }

    const deletedCount = channelIds.length;

    channelIds.forEach((id: string) => {
      const index = mockChannels.findIndex((c) => c.id === id);
      if (index > -1) {
        mockChannels.splice(index, 1);
      }
    });

    res.json({
      message: `Deleted ${deletedCount} channels`,
      count: deletedCount,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete channels" });
  }
};

export const handleDeleteChannel: RequestHandler = async (req, res) => {
  try {
    const { channelId } = req.params;

    if (!channelId) {
      res.status(400).json({ error: "Channel ID required" });
      return;
    }

    const index = mockChannels.findIndex((c) => c.id === channelId);
    if (index > -1) {
      mockChannels.splice(index, 1);
    }

    res.json({
      message: "Channel deleted",
      channelId,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete channel" });
  }
};
