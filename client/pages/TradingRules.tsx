import { Layout } from "@/components/Layout";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  BarChart3,
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TradingStep = "lot-size" | "risk-mgmt" | "limits" | "filters";

interface TradingConfig {
  lotSize: {
    mode: "manual" | "auto";
    manual: number;
    autoRiskPercent: number;
  };
  trailingStopLoss: {
    enabled: boolean;
    percentage: number;
  };
  breakEven: {
    enabled: boolean;
    threshold: number;
  };
  perTrade: {
    riskPercent: number;
    profitTarget: number;
  };
  drawdown: {
    dailyMaxPercent: number;
    monthlyMaxPercent: number;
    resetTime: "market-close" | "daily";
  };
  dailyProfit: {
    maxPercent: number;
  };
  partialClose: {
    enabled: boolean;
    percentagePerTP: number;
  };
  newsFilter: {
    enabled: boolean;
  };
}

interface Channel {
  id: string;
  name: string;
}

export default function TradingRules() {
  const [step, setStep] = useState<TradingStep>("lot-size");
  const [selectedChannel, setSelectedChannel] = useState("global");
  const [channels, setChannels] = useState<Channel[]>([
    { id: "ch_1", name: "Trading Signals Pro" },
    { id: "ch_2", name: "Forex Signals" },
    { id: "ch_3", name: "Crypto Trading Group" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [globalConfig, setGlobalConfig] = useState<TradingConfig>({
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
    newsFilter: { enabled: false },
  });

  const [channelConfigs, setChannelConfigs] = useState<
    Record<string, TradingConfig>
  >({});

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchChannels = async () => {
    try {
      const response = await fetch("/api/channels/list");
      if (response.ok) {
        const data = await response.json();
        setChannels(data.map((ch: any) => ({ id: ch.id, name: ch.name })));
      }
    } catch (err) {
      console.error("Failed to load channels:", err);
    }
  };

  const currentConfig =
    selectedChannel === "global"
      ? globalConfig
      : channelConfigs[selectedChannel] ||
        JSON.parse(JSON.stringify(globalConfig));

  const updateConfig = (updates: Partial<TradingConfig>) => {
    const newConfig = { ...currentConfig, ...updates } as TradingConfig;

    if (selectedChannel === "global") {
      setGlobalConfig(newConfig);
    } else {
      setChannelConfigs((prev) => ({
        ...prev,
        [selectedChannel]: newConfig,
      }));
    }
    setSuccess("");
    setError("");
  };

  const steps: { id: TradingStep; label: string; description: string }[] = [
    {
      id: "lot-size",
      label: "Lot Size",
      description: "Configure trade lot sizing",
    },
    {
      id: "risk-mgmt",
      label: "Risk Management",
      description: "Set risk protection rules",
    },
    { id: "limits", label: "Limits", description: "Configure trading limits" },
    { id: "filters", label: "Filters", description: "Add signal filters" },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === step);

  const saveConfig = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/trading-rules/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          global: globalConfig,
          perChannel: channelConfigs,
        }),
      });

      if (response.ok) {
        setSuccess("Trading rules saved successfully!");
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setError("Failed to save trading rules");
      }
    } catch (err) {
      setError("Failed to save trading rules");
    } finally {
      setLoading(false);
    }
  };

  const goToNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setStep(steps[currentStepIndex + 1].id as TradingStep);
    }
  };

  const goToPrevStep = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1].id as TradingStep);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold flex items-center gap-2">
            <BarChart3 className="h-8 w-8" />
            Trading Rules
          </h1>
          <p className="text-muted-foreground">
            Configure EA settings and risk management (Global and Per-Channel)
          </p>
        </div>

        {/* Alerts */}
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

        {/* Channel Selector */}
        <Card>
          <CardContent className="pt-6">
            <label className="text-sm font-medium block mb-3">
              Apply Settings To
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              <Button
                variant={selectedChannel === "global" ? "default" : "outline"}
                onClick={() => setSelectedChannel("global")}
                className={cn(
                  selectedChannel === "global" && "gradient-primary text-white",
                )}
              >
                Global
              </Button>
              {channels.map((channel) => (
                <Button
                  key={channel.id}
                  variant={
                    selectedChannel === channel.id ? "default" : "outline"
                  }
                  onClick={() => setSelectedChannel(channel.id)}
                  className={cn(
                    selectedChannel === channel.id &&
                      "gradient-primary text-white",
                  )}
                >
                  {channel.name.split(" ")[0]}
                </Button>
              ))}
            </div>
            {selectedChannel !== "global" && (
              <p className="text-xs text-muted-foreground mt-2">
                Configuring settings for:{" "}
                {channels.find((c) => c.id === selectedChannel)?.name}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {steps.map((s, idx) => (
            <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setStep(s.id as TradingStep)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full font-semibold transition-all",
                  step === s.id
                    ? "bg-primary text-white"
                    : currentStepIndex > idx
                      ? "bg-success text-white"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {currentStepIndex > idx ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  idx + 1
                )}
              </button>
              <div className="hidden sm:block">
                <p className="text-sm font-medium">{s.label}</p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "mx-2 h-1 w-8 rounded-full transition-all",
                    currentStepIndex > idx ? "bg-success" : "bg-border",
                  )}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card>
          <CardHeader>
            <CardTitle>{steps.find((s) => s.id === step)?.label}</CardTitle>
            <CardDescription>
              {steps.find((s) => s.id === step)?.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Lot Size */}
            {step === "lot-size" && (
              <div className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Choose between fixed manual lot size or automatic risk-based
                    sizing.
                  </AlertDescription>
                </Alert>

                {/* Manual Mode */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <Label className="font-semibold">Manual Lot Size</Label>
                      <p className="text-xs text-muted-foreground">
                        Fixed lot size for all trades
                      </p>
                    </div>
                    <Switch
                      checked={currentConfig.lotSize.mode === "manual"}
                      onCheckedChange={() =>
                        updateConfig({
                          lotSize: {
                            ...currentConfig.lotSize,
                            mode: "manual",
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.lotSize.mode === "manual" && (
                    <Input
                      type="number"
                      step="0.01"
                      value={currentConfig.lotSize.manual}
                      onChange={(e) =>
                        updateConfig({
                          lotSize: {
                            ...currentConfig.lotSize,
                            manual: parseFloat(e.target.value),
                          },
                        })
                      }
                      placeholder="0.10"
                    />
                  )}
                </div>

                {/* Auto Mode */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <Label className="font-semibold">
                        Auto Risk-Based Size
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Automatically calculate lot based on account risk
                      </p>
                    </div>
                    <Switch
                      checked={currentConfig.lotSize.mode === "auto"}
                      onCheckedChange={() =>
                        updateConfig({
                          lotSize: {
                            ...currentConfig.lotSize,
                            mode: "auto",
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.lotSize.mode === "auto" && (
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.lotSize.autoRiskPercent}
                        onChange={(e) =>
                          updateConfig({
                            lotSize: {
                              ...currentConfig.lotSize,
                              autoRiskPercent: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="2"
                      />
                      <span className="text-sm text-muted-foreground">
                        % of account
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Risk Management */}
            {step === "risk-mgmt" && (
              <div className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Configure trailing stops, break-even, and partial close
                    settings.
                  </AlertDescription>
                </Alert>

                {/* Trailing Stop Loss */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="font-semibold">Trailing Stop Loss</Label>
                    <Switch
                      checked={currentConfig.trailingStopLoss.enabled}
                      onCheckedChange={(checked) =>
                        updateConfig({
                          trailingStopLoss: {
                            ...currentConfig.trailingStopLoss,
                            enabled: checked,
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.trailingStopLoss.enabled && (
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.trailingStopLoss.percentage}
                        onChange={(e) =>
                          updateConfig({
                            trailingStopLoss: {
                              ...currentConfig.trailingStopLoss,
                              percentage: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="10"
                      />
                      <span className="text-sm text-muted-foreground">
                        % from peak
                      </span>
                    </div>
                  )}
                </div>

                {/* Break Even */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="font-semibold">Break Even</Label>
                    <Switch
                      checked={currentConfig.breakEven.enabled}
                      onCheckedChange={(checked) =>
                        updateConfig({
                          breakEven: {
                            ...currentConfig.breakEven,
                            enabled: checked,
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.breakEven.enabled && (
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.breakEven.threshold}
                        onChange={(e) =>
                          updateConfig({
                            breakEven: {
                              ...currentConfig.breakEven,
                              threshold: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="1.5"
                      />
                      <span className="text-sm text-muted-foreground">
                        pips before BE
                      </span>
                    </div>
                  )}
                </div>

                {/* Partial Close */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="font-semibold">Partial Close</Label>
                    <Switch
                      checked={currentConfig.partialClose.enabled}
                      onCheckedChange={(checked) =>
                        updateConfig({
                          partialClose: {
                            ...currentConfig.partialClose,
                            enabled: checked,
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.partialClose.enabled && (
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="1"
                        value={currentConfig.partialClose.percentagePerTP}
                        onChange={(e) =>
                          updateConfig({
                            partialClose: {
                              ...currentConfig.partialClose,
                              percentagePerTP: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="50"
                      />
                      <span className="text-sm text-muted-foreground">
                        % per TP
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Limits */}
            {step === "limits" && (
              <div className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Set daily, monthly, and per-trade limits to protect your
                    account.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Per Trade Risk */}
                  <div className="space-y-2 rounded-lg border border-border p-4">
                    <Label className="font-semibold">Per Trade Risk</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.perTrade.riskPercent}
                        onChange={(e) =>
                          updateConfig({
                            perTrade: {
                              ...currentConfig.perTrade,
                              riskPercent: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="2"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>

                  {/* Per Trade Profit */}
                  <div className="space-y-2 rounded-lg border border-border p-4">
                    <Label className="font-semibold">
                      Per Trade Profit Target
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="1"
                        value={currentConfig.perTrade.profitTarget}
                        onChange={(e) =>
                          updateConfig({
                            perTrade: {
                              ...currentConfig.perTrade,
                              profitTarget: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="100"
                      />
                      <span className="text-sm text-muted-foreground">USD</span>
                    </div>
                  </div>

                  {/* Daily Drawdown */}
                  <div className="space-y-2 rounded-lg border border-border p-4">
                    <Label className="font-semibold">Daily Max Drawdown</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.drawdown.dailyMaxPercent}
                        onChange={(e) =>
                          updateConfig({
                            drawdown: {
                              ...currentConfig.drawdown,
                              dailyMaxPercent: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="5"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>

                  {/* Monthly Drawdown */}
                  <div className="space-y-2 rounded-lg border border-border p-4">
                    <Label className="font-semibold">
                      Monthly Max Drawdown
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.drawdown.monthlyMaxPercent}
                        onChange={(e) =>
                          updateConfig({
                            drawdown: {
                              ...currentConfig.drawdown,
                              monthlyMaxPercent: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="15"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>

                  {/* Daily Profit Max */}
                  <div className="space-y-2 rounded-lg border border-border p-4 md:col-span-2">
                    <Label className="font-semibold">
                      Daily Profit Maximum
                    </Label>
                    <p className="text-xs text-muted-foreground mb-2">
                      Stop trading after reaching daily profit target
                    </p>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        value={currentConfig.dailyProfit.maxPercent}
                        onChange={(e) =>
                          updateConfig({
                            dailyProfit: {
                              maxPercent: parseFloat(e.target.value),
                            },
                          })
                        }
                        placeholder="10"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Filters */}
            {step === "filters" && (
              <div className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Configure additional signal filters and integrations.
                  </AlertDescription>
                </Alert>

                {/* News Filter */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-semibold">News Filter</Label>
                      <p className="text-xs text-muted-foreground">
                        Skip trading during high-impact news events
                      </p>
                    </div>
                    <Switch
                      checked={currentConfig.newsFilter.enabled}
                      onCheckedChange={(checked) =>
                        updateConfig({
                          newsFilter: {
                            enabled: checked,
                          },
                        })
                      }
                    />
                  </div>
                  {currentConfig.newsFilter.enabled && (
                    <Alert className="mt-3">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        News filter is active. High-impact economic news will
                        pause trading.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <Alert className="border-success bg-success/10">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <AlertDescription className="text-success">
                    All filters configured. Your system is ready for trading.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex gap-3 justify-between">
          <Button
            variant="outline"
            onClick={goToPrevStep}
            disabled={currentStepIndex === 0}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Previous
          </Button>

          {currentStepIndex === steps.length - 1 ? (
            <Button
              onClick={saveConfig}
              disabled={loading}
              className="ml-auto gradient-primary text-white"
            >
              {loading ? (
                <LoadingSpinner />
              ) : (
                <CheckCircle className="mr-2 h-4 w-4" />
              )}
              Save Rules
            </Button>
          ) : (
            <Button onClick={goToNextStep} className="ml-auto">
              Next
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Layout>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="mr-2 h-4 w-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
