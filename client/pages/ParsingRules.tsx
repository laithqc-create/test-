import { Layout } from "@/components/Layout";
import { useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Plus,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ParsingStep = "keywords" | "symbols" | "tp-selection" | "ignore-rules";

interface Keyword {
  id: string;
  text: string;
  type: "buy" | "sell" | "long" | "short" | "sl" | "tp" | "custom";
}

interface Symbol {
  id: string;
  text: string;
  enabled: boolean;
}

export default function ParsingRules() {
  const [step, setStep] = useState<ParsingStep>("keywords");
  const [keywords, setKeywords] = useState<Keyword[]>([
    { id: "1", text: "BUY", type: "buy" },
    { id: "2", text: "SELL", type: "sell" },
    { id: "3", text: "LONG", type: "long" },
    { id: "4", text: "SHORT", type: "short" },
    { id: "5", text: "SL", type: "sl" },
    { id: "6", text: "TP", type: "tp" },
  ]);
  const [symbols, setSymbols] = useState<Symbol[]>([
    { id: "1", text: "XAUUSD", enabled: true },
    { id: "2", text: "EURUSD", enabled: true },
    { id: "3", text: "GBPUSD", enabled: false },
    { id: "4", text: "BTCUSD", enabled: true },
  ]);
  const [tpOptions, setTpOptions] = useState<string[]>([
    "TP1",
    "TP2",
    "TP3",
    "All",
  ]);
  const [ignoreRules, setIgnoreRules] = useState<string[]>([
    "Forwarded from",
    "No SL",
  ]);
  const [newKeyword, setNewKeyword] = useState("");
  const [newSymbol, setNewSymbol] = useState("");
  const [newTPOption, setNewTPOption] = useState("");
  const [newIgnoreRule, setNewIgnoreRule] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const steps: { id: ParsingStep; label: string; description: string }[] = [
    {
      id: "keywords",
      label: "Keywords",
      description: "Define trade action keywords",
    },
    {
      id: "symbols",
      label: "Symbols",
      description: "Select trading instruments",
    },
    {
      id: "tp-selection",
      label: "TP Selection",
      description: "Choose which TPs to copy",
    },
    {
      id: "ignore-rules",
      label: "Ignore Rules",
      description: "Set exclusion criteria",
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === step);

  // Keywords handlers
  const addKeyword = () => {
    if (!newKeyword.trim()) {
      setError("Keyword cannot be empty");
      return;
    }
    setKeywords([
      ...keywords,
      { id: `kw_${Date.now()}`, text: newKeyword, type: "custom" },
    ]);
    setNewKeyword("");
    setSuccess("Keyword added");
  };

  const removeKeyword = (id: string) => {
    setKeywords(keywords.filter((k) => k.id !== id));
  };

  // Symbols handlers
  const addSymbol = () => {
    if (!newSymbol.trim()) {
      setError("Symbol cannot be empty");
      return;
    }
    setSymbols([
      ...symbols,
      { id: `sym_${Date.now()}`, text: newSymbol, enabled: true },
    ]);
    setNewSymbol("");
    setSuccess("Symbol added");
  };

  const removeSymbol = (id: string) => {
    setSymbols(symbols.filter((s) => s.id !== id));
  };

  const toggleSymbol = (id: string) => {
    setSymbols(
      symbols.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    );
  };

  // TP handlers
  const addTPOption = () => {
    if (!newTPOption.trim()) {
      setError("TP option cannot be empty");
      return;
    }
    setTpOptions([...tpOptions, newTPOption]);
    setNewTPOption("");
    setSuccess("TP option added");
  };

  const removeTPOption = (option: string) => {
    setTpOptions(tpOptions.filter((t) => t !== option));
  };

  // Ignore rules handlers
  const addIgnoreRule = () => {
    if (!newIgnoreRule.trim()) {
      setError("Ignore rule cannot be empty");
      return;
    }
    setIgnoreRules([...ignoreRules, newIgnoreRule]);
    setNewIgnoreRule("");
    setSuccess("Ignore rule added");
  };

  const removeIgnoreRule = (rule: string) => {
    setIgnoreRules(ignoreRules.filter((r) => r !== rule));
  };

  // Save configuration
  const saveConfig = async () => {
    try {
      const response = await fetch("/api/parsing-rules/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords, symbols, tpOptions, ignoreRules }),
      });

      if (response.ok) {
        setSuccess("Parsing rules saved successfully!");
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setError("Failed to save parsing rules");
      }
    } catch (err) {
      setError("Failed to save parsing rules");
    }
  };

  const goToNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      setStep(steps[currentStepIndex + 1].id as ParsingStep);
      setError("");
      setSuccess("");
    }
  };

  const goToPrevStep = () => {
    if (currentStepIndex > 0) {
      setStep(steps[currentStepIndex - 1].id as ParsingStep);
      setError("");
      setSuccess("");
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold flex items-center gap-2">
            <Activity className="h-8 w-8" />
            Parsing Rules
          </h1>
          <p className="text-muted-foreground">
            Configure keywords, symbols, and signal detection patterns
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

        {/* Step Indicator */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {steps.map((s, idx) => (
            <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => setStep(s.id as ParsingStep)}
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
            {/* Step 1: Keywords */}
            {step === "keywords" && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Add keywords the system should look for. Not case-sensitive.
                    Supports multiple languages (English, Arabic, etc.).
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Add New Keyword</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder='e.g., "Buy", "Entry", "متاح للدخول"'
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addKeyword()}
                    />
                    <Button onClick={addKeyword} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Current Keywords ({keywords.length})
                  </label>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {keywords.map((keyword) => (
                      <div
                        key={keyword.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div>
                          <p className="font-medium">{keyword.text}</p>
                          <p className="text-xs text-muted-foreground">
                            Type: {keyword.type}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeKeyword(keyword.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Symbols */}
            {step === "symbols" && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Choose which trading instruments to monitor. Only enabled
                    symbols will trigger signals.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Add New Symbol</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., XAUUSD, EURUSD"
                      value={newSymbol}
                      onChange={(e) => setNewSymbol(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addSymbol()}
                    />
                    <Button onClick={addSymbol} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Monitored Symbols ({symbols.filter((s) => s.enabled).length}
                    /{symbols.length})
                  </label>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {symbols.map((symbol) => (
                      <div
                        key={symbol.id}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <Checkbox
                            checked={symbol.enabled}
                            onCheckedChange={() => toggleSymbol(symbol.id)}
                          />
                          <span
                            className={cn(
                              "font-mono font-semibold",
                              symbol.enabled
                                ? "text-foreground"
                                : "text-muted-foreground line-through",
                            )}
                          >
                            {symbol.text}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeSymbol(symbol.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: TP Selection */}
            {step === "tp-selection" && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Define which take-profit levels the system should copy.
                    Select all to perform partial closes at each TP level.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Add TP Option</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder='e.g., "TP1", "TP2", "All"'
                      value={newTPOption}
                      onChange={(e) => setNewTPOption(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addTPOption()}
                    />
                    <Button onClick={addTPOption} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    TP Options ({tpOptions.length})
                  </label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {tpOptions.map((option) => (
                      <div
                        key={option}
                        className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                      >
                        <span className="font-medium text-sm">{option}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeTPOption(option)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Ignore Rules */}
            {step === "ignore-rules" && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Define criteria to ignore certain messages. Messages
                    matching these rules will not trigger signals. "Forwarded
                    from" is enabled by default.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Add Ignore Rule</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder='e.g., "no SL", "demo", "test"'
                      value={newIgnoreRule}
                      onChange={(e) => setNewIgnoreRule(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && addIgnoreRule()}
                    />
                    <Button onClick={addIgnoreRule} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Current Ignore Rules ({ignoreRules.length})
                  </label>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {ignoreRules.map((rule) => (
                      <div
                        key={rule}
                        className="flex items-center justify-between rounded-lg border border-destructive/20 bg-destructive/5 p-3"
                      >
                        <span className="text-sm font-medium">{rule}</span>
                        {rule !== "Forwarded from" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeIgnoreRule(rule)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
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
              className="ml-auto gradient-primary text-white"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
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
