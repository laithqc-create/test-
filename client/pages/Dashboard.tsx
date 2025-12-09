import { Layout } from "@/components/Layout";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  TrendingUp,
  Activity,
  Zap,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Signal {
  id: string;
  symbol: string;
  action: "BUY" | "SELL";
  channel: string;
  price: number;
  timestamp: string;
  status: "pending" | "executed" | "failed";
}

interface Stats {
  activeChannels: number;
  totalSignals: number;
  executedSignals: number;
  failedSignals: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    activeChannels: 0,
    totalSignals: 0,
    executedSignals: 0,
    failedSignals: 0,
  });
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard/status");
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setSignals(data.signals);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: "Active Channels",
      value: stats.activeChannels,
      icon: Activity,
      color: "text-primary",
    },
    {
      label: "Total Signals",
      value: stats.totalSignals,
      icon: Zap,
      color: "text-accent",
    },
    {
      label: "Executed",
      value: stats.executedSignals,
      icon: TrendingUp,
      color: "text-success",
    },
    {
      label: "Failed",
      value: stats.failedSignals,
      icon: AlertCircle,
      color: "text-destructive",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              Monitor your active channels and trading signals in real-time
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 lg:grid-cols-4 md:grid-cols-2">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                    <Icon className={cn("h-6 w-6 opacity-50", stat.color)} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Signals */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Trading Signals</CardTitle>
            <CardDescription>
              Latest signals detected and forwarded to MetaTrader 5
            </CardDescription>
          </CardHeader>
          <CardContent>
            {signals.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No signals yet. Go to Trading tab to connect channels and start monitoring.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-3">
                {signals.map((signal) => (
                  <div
                    key={signal.id}
                    className="flex items-center justify-between rounded-lg border border-border p-4"
                  >
                    <div className="flex flex-1 items-center gap-4">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-lg font-bold text-white",
                          signal.action === "BUY"
                            ? "bg-success"
                            : "bg-destructive"
                        )}
                      >
                        {signal.action === "BUY" ? "+" : "-"}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{signal.symbol}</h4>
                          <span
                            className={cn(
                              "rounded px-2 py-1 text-xs font-medium",
                              signal.action === "BUY"
                                ? "bg-success/10 text-success"
                                : "bg-destructive/10 text-destructive"
                            )}
                          >
                            {signal.action}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {signal.channel} • ${signal.price}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">
                          {new Date(signal.timestamp).toLocaleTimeString()}
                        </p>
                        <p
                          className={cn(
                            "text-xs font-medium",
                            signal.status === "executed"
                              ? "text-success"
                              : signal.status === "failed"
                              ? "text-destructive"
                              : "text-warning"
                          )}
                        >
                          {signal.status.charAt(0).toUpperCase() +
                            signal.status.slice(1)}
                        </p>
                      </div>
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
