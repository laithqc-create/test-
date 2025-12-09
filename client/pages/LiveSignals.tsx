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
import { TrendingUp, AlertCircle, RefreshCw, Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface Signal {
  id: string;
  symbol: string;
  action: "BUY" | "SELL";
  price: number;
  channel: string;
  status: "pending" | "executed" | "failed" | "closed";
  timestamp: string;
  profit?: number;
}

export default function LiveSignals() {
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSignals();
    const interval = setInterval(fetchSignals, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchSignals = async () => {
    try {
      const response = await fetch("/api/signals/list");
      if (response.ok) {
        const data = await response.json();
        setSignals(data);
      }
    } catch (err) {
      console.error("Failed to fetch signals:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "executed":
        return "bg-success/10 text-success";
      case "pending":
        return "bg-warning/10 text-warning";
      case "closed":
        return "bg-muted/10 text-muted-foreground";
      case "failed":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted/10 text-muted-foreground";
    }
  };

  const getActionColor = (action: string) => {
    return action === "BUY"
      ? "bg-success/10 text-success"
      : "bg-destructive/10 text-destructive";
  };

  const stats = {
    total: signals.length,
    executed: signals.filter((s) => s.status === "executed").length,
    pending: signals.filter((s) => s.status === "pending").length,
    totalProfit: signals.reduce((sum, s) => sum + (s.profit ?? 0), 0),
  };

  const exportSignals = () => {
    const csv = [
      ["Symbol", "Action", "Price", "Channel", "Status", "Time", "Profit"],
      ...signals.map((s) => [
        s.symbol,
        s.action,
        s.price,
        s.channel,
        s.status,
        new Date(s.timestamp).toLocaleTimeString(),
        s.profit || "-",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `signals_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold flex items-center gap-2">
              <TrendingUp className="h-8 w-8" />
              Live Signals
            </h1>
            <p className="text-muted-foreground">
              Real-time signals from all channels
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchSignals}
              disabled={loading}
            >
              <RefreshCw
                className={cn("mr-2 h-4 w-4", loading && "animate-spin")}
              />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportSignals}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Total</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Executed</p>
              <p className="text-3xl font-bold text-success">
                {stats.executed}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Pending</p>
              <p className="text-3xl font-bold text-warning">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Total Profit</p>
              <p
                className={cn(
                  "text-3xl font-bold",
                  stats.totalProfit >= 0 ? "text-success" : "text-destructive",
                )}
              >
                ${stats.totalProfit.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Signals ({signals.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : signals.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No signals yet. Check your channel connections.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-4">Symbol</th>
                      <th className="text-left py-2 px-4">Action</th>
                      <th className="text-left py-2 px-4">Price</th>
                      <th className="text-left py-2 px-4">Channel</th>
                      <th className="text-left py-2 px-4">Status</th>
                      <th className="text-left py-2 px-4">Time</th>
                      <th className="text-left py-2 px-4">Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {signals.map((signal) => (
                      <tr
                        key={signal.id}
                        className="border-b hover:bg-muted/50"
                      >
                        <td className="py-2 px-4 font-mono font-bold">
                          {signal.symbol}
                        </td>
                        <td className="py-2 px-4">
                          <span
                            className={cn(
                              "text-xs font-semibold px-2 py-1 rounded",
                              getActionColor(signal.action),
                            )}
                          >
                            {signal.action}
                          </span>
                        </td>
                        <td className="py-2 px-4 font-mono">{signal.price}</td>
                        <td className="py-2 px-4">{signal.channel}</td>
                        <td className="py-2 px-4">
                          <span
                            className={cn(
                              "text-xs font-semibold px-2 py-1 rounded",
                              getStatusColor(signal.status),
                            )}
                          >
                            {signal.status}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-muted-foreground">
                          {new Date(signal.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2 px-4">
                          {signal.profit ? (
                            <span
                              className={cn(
                                "font-semibold",
                                signal.profit >= 0
                                  ? "text-success"
                                  : "text-destructive",
                              )}
                            >
                              ${signal.profit.toFixed(2)}
                            </span>
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
