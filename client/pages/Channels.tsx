import { Layout } from "@/components/Layout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Play,
  Pause,
  Trash2,
  Layers,
  AlertCircle,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Channel {
  id: string;
  name: string;
  type: "channel" | "group";
  isActive: boolean;
  signalCount: number;
  lastSignal?: string;
  membersCount?: number;
}

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<Set<string>>(
    new Set(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/channels/list");
      if (response.ok) {
        const data = await response.json();
        setChannels(data);
      } else {
        setError("Failed to load channels");
      }
    } catch (err) {
      setError("Failed to load channels");
    } finally {
      setLoading(false);
    }
  };

  const toggleChannelSelection = (channelId: string) => {
    const newSelected = new Set(selectedChannels);
    if (newSelected.has(channelId)) {
      newSelected.delete(channelId);
    } else {
      newSelected.add(channelId);
    }
    setSelectedChannels(newSelected);
  };

  const toggleAllChannels = () => {
    if (selectedChannels.size === channels.length) {
      setSelectedChannels(new Set());
    } else {
      setSelectedChannels(new Set(channels.map((c) => c.id)));
    }
  };

  const handleBulkPlay = async () => {
    try {
      const response = await fetch("/api/channels/bulk-play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelIds: Array.from(selectedChannels) }),
      });

      if (response.ok) {
        setSuccess("Started monitoring selected channels");
        setChannels((prev) =>
          prev.map((ch) =>
            selectedChannels.has(ch.id) ? { ...ch, isActive: true } : ch,
          ),
        );
      }
    } catch (err) {
      setError("Failed to start monitoring");
    }
  };

  const handleBulkPause = async () => {
    try {
      const response = await fetch("/api/channels/bulk-pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelIds: Array.from(selectedChannels) }),
      });

      if (response.ok) {
        setSuccess("Paused monitoring selected channels");
        setChannels((prev) =>
          prev.map((ch) =>
            selectedChannels.has(ch.id) ? { ...ch, isActive: false } : ch,
          ),
        );
      }
    } catch (err) {
      setError("Failed to pause monitoring");
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedChannels.size} channel(s)?`)) return;

    try {
      const response = await fetch("/api/channels/bulk-delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelIds: Array.from(selectedChannels) }),
      });

      if (response.ok) {
        setSuccess(`Deleted ${selectedChannels.size} channel(s)`);
        setChannels((prev) =>
          prev.filter((ch) => !selectedChannels.has(ch.id)),
        );
        setSelectedChannels(new Set());
      }
    } catch (err) {
      setError("Failed to delete channels");
    }
  };

  const toggleChannelStatus = async (channelId: string, newStatus: boolean) => {
    try {
      const endpoint = newStatus ? "/api/channels/play" : "/api/channels/pause";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId }),
      });

      if (response.ok) {
        setChannels((prev) =>
          prev.map((ch) =>
            ch.id === channelId ? { ...ch, isActive: newStatus } : ch,
          ),
        );
      }
    } catch (err) {
      setError("Failed to update channel");
    }
  };

  const deleteChannel = async (channelId: string) => {
    if (!confirm("Delete this channel?")) return;

    try {
      const response = await fetch(`/api/channels/${channelId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setSuccess("Channel deleted");
        setChannels((prev) => prev.filter((ch) => ch.id !== channelId));
      }
    } catch (err) {
      setError("Failed to delete channel");
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold flex items-center gap-2">
              <Layers className="h-8 w-8" />
              Monitoring Channels
            </h1>
            <p className="text-muted-foreground">
              Manage your monitored Telegram channels and groups
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchChannels}
            disabled={loading}
          >
            <RefreshCw
              className={cn("mr-2 h-4 w-4", loading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="border-success bg-success/10">
            <CheckCircle className="h-4 w-4 text-success" />
            <AlertDescription className="text-success">
              {success}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>All Channels ({channels.length})</CardTitle>
                <CardDescription>
                  {selectedChannels.size > 0
                    ? `${selectedChannels.size} selected`
                    : "Manage your channels"}
                </CardDescription>
              </div>
              {selectedChannels.size > 0 && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleBulkPlay}>
                    <Play className="mr-2 h-4 w-4" />
                    Play
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleBulkPause}>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleBulkDelete}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : channels.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No channels connected. Go to Setup to connect your Telegram
                  account.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Checkbox
                    checked={selectedChannels.size === channels.length}
                    onCheckedChange={toggleAllChannels}
                  />
                  <span className="text-sm font-medium">
                    Select All ({channels.length})
                  </span>
                </div>

                {channels.map((channel) => (
                  <div
                    key={channel.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-card/50"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <Checkbox
                        checked={selectedChannels.has(channel.id)}
                        onCheckedChange={() =>
                          toggleChannelSelection(channel.id)
                        }
                      />
                      <div
                        className={cn(
                          "h-3 w-3 rounded-full",
                          channel.isActive
                            ? "bg-success animate-pulse"
                            : "bg-muted",
                        )}
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold">{channel.name}</h4>
                        <div className="flex gap-3 text-xs text-muted-foreground">
                          <span className="capitalize">
                            {channel.type === "channel" ? "Channel" : "Group"}
                          </span>
                          <span>•</span>
                          <span>Signals: {channel.signalCount}</span>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "text-xs font-semibold px-2 py-1 rounded-full",
                          channel.isActive
                            ? "bg-success/10 text-success"
                            : "bg-warning/10 text-warning",
                        )}
                      >
                        {channel.isActive ? "Active" : "Paused"}
                      </span>
                    </div>

                    <div className="flex gap-2 ml-4">
                      {channel.isActive ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleChannelStatus(channel.id, false)}
                        >
                          <Pause className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleChannelStatus(channel.id, true)}
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteChannel(channel.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
