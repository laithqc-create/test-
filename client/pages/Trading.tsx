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
import { Checkbox } from "@/components/ui/checkbox";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
  Phone,
  Lock,
  Send,
  CheckCircle,
  AlertCircle,
  Copy,
  Play,
  Pause,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TradingStep = "phone" | "otp" | "channels" | "review";

interface Channel {
  id: string;
  name: string;
  type: "channel" | "group";
  isActive: boolean;
  signalCount: number;
}

export default function Trading() {
  const [step, setStep] = useState<TradingStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sessionId, setSessionId] = useState("");

  // Step 1: Request OTP
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/telegram/initiate-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });

      if (!response.ok) throw new Error("Failed to initiate login");

      const data = await response.json();
      setSessionId(data.sessionId);
      setSuccess("OTP sent to your Telegram chat!");
      setStep("otp");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send OTP. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/telegram/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, otp }),
      });

      if (!response.ok) throw new Error("Invalid OTP. Please try again.");

      const data = await response.json();
      setSuccess("Authentication successful!");

      // Fetch channels after successful auth
      const channelsResponse = await fetch(
        `/api/telegram/channels?sessionId=${sessionId}`,
      );
      if (!channelsResponse.ok) throw new Error("Failed to fetch channels");

      const channelsData: Channel[] = await channelsResponse.json();
      setChannels(channelsData);
      setStep("channels");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Select Channels
  const handleChannelsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedChannels.length === 0) {
      setError("Please select at least one channel");
      return;
    }

    setStep("review");
  };

  // Step 4: Review and Finish
  const handleFinish = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/telegram/add-channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, channelIds: selectedChannels }),
      });

      if (!response.ok) throw new Error("Failed to add channels");

      setSuccess("Channels added successfully!");
      // Redirect to channels page
      window.location.href = "/channels";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add channels.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setStep("phone");
    setPhone("");
    setOtp("");
    setSelectedChannels([]);
    setChannels([]);
    setSessionId("");
    setError("");
    setSuccess("");
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Trading Setup</h1>
          <p className="text-muted-foreground">
            Connect your Telegram account and select channels to monitor for
            trading signals
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-4">
          {[
            { id: "phone", label: "Phone" },
            { id: "otp", label: "Verify OTP" },
            { id: "channels", label: "Select Channels" },
            { id: "review", label: "Review" },
          ].map((item, idx, arr) => (
            <div key={item.id} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full font-semibold transition-all",
                  step === item.id
                    ? "bg-primary text-white"
                    : ["phone", "otp", "channels", "review"].indexOf(step) >
                        arr.indexOf(item)
                      ? "bg-success text-white"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {["phone", "otp", "channels", "review"].indexOf(step) >
                arr.indexOf(item) ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  idx + 1
                )}
              </div>
              <span className="hidden text-sm font-medium sm:inline">
                {item.label}
              </span>
              {idx < arr.length - 1 && (
                <div
                  className={cn(
                    "mx-2 h-1 w-8 rounded-full transition-all",
                    ["phone", "otp", "channels", "review"].indexOf(step) >
                      arr.indexOf(item)
                      ? "bg-success"
                      : "bg-border",
                  )}
                />
              )}
            </div>
          ))}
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

        {/* Step 1: Phone Number */}
        {step === "phone" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Enter Your Telegram Phone Number
              </CardTitle>
              <CardDescription>
                You'll receive an OTP code via Telegram. Make sure you're using
                the same phone number as your Telegram account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePhoneSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone Number</label>
                  <Input
                    type="tel"
                    placeholder="+1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Include the country code (e.g., +1 for USA)
                  </p>
                </div>
                <Button
                  type="submit"
                  disabled={loading || !phone}
                  className="w-full gradient-primary text-white"
                >
                  {loading ? (
                    <LoadingSpinner />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  {loading ? "Sending OTP..." : "Send OTP Code"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Step 2: OTP Verification */}
        {step === "otp" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Verify Your OTP Code
              </CardTitle>
              <CardDescription>
                Check your Telegram chat for the code. It's usually a 5-digit
                number.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert className="mb-6 border-warning bg-warning/10">
                <AlertCircle className="h-4 w-4 text-warning" />
                <AlertDescription className="text-warning">
                  OTP sent to Telegram. Look for a message from your bot.
                </AlertDescription>
              </Alert>
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">OTP Code</label>
                  <Input
                    type="text"
                    placeholder="12345"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={loading}
                    maxLength={6}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading || !otp}
                  className="w-full gradient-primary text-white"
                >
                  {loading ? <LoadingSpinner /> : null}
                  {loading ? "Verifying..." : "Verify OTP"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("phone")}
                  disabled={loading}
                >
                  Back
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Select Channels */}
        {step === "channels" && (
          <Card>
            <CardHeader>
              <CardTitle>Select Channels to Monitor</CardTitle>
              <CardDescription>
                Choose which channels and groups you want to monitor for trading
                signals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChannelsSubmit} className="space-y-4">
                <div className="max-h-96 space-y-2 overflow-y-auto">
                  {channels.map((channel) => (
                    <div
                      key={channel.id}
                      className="flex items-center space-x-3 rounded-lg border border-border p-3"
                    >
                      <Checkbox
                        id={channel.id}
                        checked={selectedChannels.includes(channel.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedChannels([
                              ...selectedChannels,
                              channel.id,
                            ]);
                          } else {
                            setSelectedChannels(
                              selectedChannels.filter(
                                (id) => id !== channel.id,
                              ),
                            );
                          }
                        }}
                        disabled={loading}
                      />
                      <div className="flex-1">
                        <label
                          htmlFor={channel.id}
                          className="cursor-pointer font-medium"
                        >
                          {channel.name}
                        </label>
                        <p className="text-xs text-muted-foreground">
                          {channel.type === "channel" ? "Channel" : "Group"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {channels.length === 0 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      No channels or groups found. Join some channels and try
                      again.
                    </AlertDescription>
                  </Alert>
                )}
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    disabled={loading || selectedChannels.length === 0}
                    className="flex-1 gradient-primary text-white"
                  >
                    {loading ? <LoadingSpinner /> : null}
                    {loading ? "Next..." : "Next"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep("otp")}
                    disabled={loading}
                  >
                    Back
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Review */}
        {step === "review" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-success" />
                Review Selected Channels
              </CardTitle>
              <CardDescription>
                You've selected {selectedChannels.length} channel(s). Click
                "Finish" to start monitoring.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Selected Channels ({selectedChannels.length})
                </label>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedChannels.map((channelId) => {
                    const channel = channels.find((c) => c.id === channelId);
                    return (
                      <div
                        key={channelId}
                        className="flex items-center gap-3 rounded-lg border border-border bg-card/50 p-3"
                      >
                        <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
                        <div className="flex-1">
                          <p className="font-medium">{channel?.name}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {channel?.type === "channel" ? "Channel" : "Group"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Alert className="border-success bg-success/10">
                <CheckCircle className="h-4 w-4 text-success" />
                <AlertDescription className="text-success">
                  You're all set! Click "Finish" to start monitoring these
                  channels for trading signals.
                </AlertDescription>
              </Alert>

              <div className="flex gap-3">
                <Button
                  onClick={handleFinish}
                  disabled={loading}
                  className="flex-1 gradient-primary text-white"
                >
                  {loading ? (
                    <LoadingSpinner />
                  ) : (
                    <CheckCircle className="mr-2 h-4 w-4" />
                  )}
                  {loading ? "Finishing..." : "Finish"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
