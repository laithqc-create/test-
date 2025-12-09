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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
  Phone,
  Lock,
  Send,
  CheckCircle,
  AlertCircle,
  Copy,
  Key,
  Settings,
  Activity,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TelegramStep = "phone" | "otp" | "review";

interface LicenseInfo {
  key: string;
  status: "verified" | "expired" | "invalid" | "pending";
  expiryDate: string;
  package: string;
  maxAccounts: number;
  accountsUsed: number;
}

interface AppStatus {
  telegram: "connected" | "disconnected" | "error";
  mt5: "connected" | "disconnected" | "error";
  pythonBackend: "online" | "offline" | "error";
  lastCheck: string;
}

export default function Setup() {
  const [activeTab, setActiveTab] = useState("license");
  const [telegramStep, setTelegramStep] = useState<TelegramStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [copied, setCopied] = useState(false);

  const [licenseInfo] = useState<LicenseInfo>({
    key: "SB-PROD-2024-ABC123XYZ789",
    status: "verified",
    expiryDate: "2025-12-31",
    package: "Professional",
    maxAccounts: 5,
    accountsUsed: 1,
  });

  const [appStatus, setAppStatus] = useState<AppStatus>({
    telegram: "disconnected",
    mt5: "disconnected",
    pythonBackend: "offline",
    lastCheck: new Date().toISOString(),
  });

  // Check application status
  useEffect(() => {
    if (activeTab === "status") {
      checkApplicationStatus();
      const interval = setInterval(checkApplicationStatus, 10000);
      return () => clearInterval(interval);
    }
  }, [activeTab]);

  const checkApplicationStatus = async () => {
    try {
      const response = await fetch("/api/system/status");
      if (response.ok) {
        const data = await response.json();
        setAppStatus(data);
      }
    } catch (err) {
      console.error("Failed to check status:", err);
    }
  };

  // Copy license key
  const copyLicenseKey = () => {
    navigator.clipboard.writeText(licenseInfo.key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Telegram Step 1: Request OTP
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
      setTelegramStep("otp");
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

  // Telegram Step 2: Verify OTP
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

      setSuccess("Authentication successful!");
      setTelegramStep("review");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Telegram Step 3: Finish
  const handleTelegramFinish = async () => {
    try {
      const response = await fetch("/api/telegram/save-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok) throw new Error("Failed to save session");

      setSuccess("Telegram integration completed!");
      // Redirect to channels
      setTimeout(() => {
        window.location.href = "/channels";
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save session.");
    }
  };

  const handleTelegramCancel = () => {
    setTelegramStep("phone");
    setPhone("");
    setOtp("");
    setSessionId("");
    setError("");
    setSuccess("");
  };

  const getStatusColor = (status: string) => {
    return status === "connected" ||
      status === "online" ||
      status === "verified"
      ? "text-success"
      : status === "disconnected" || status === "offline"
        ? "text-warning"
        : "text-destructive";
  };

  const getStatusBgColor = (status: string) => {
    return status === "connected" ||
      status === "online" ||
      status === "verified"
      ? "bg-success/10"
      : status === "disconnected" || status === "offline"
        ? "bg-warning/10"
        : "bg-destructive/10";
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold flex items-center gap-2">
            <Settings className="h-8 w-8" />
            Setup
          </h1>
          <p className="text-muted-foreground">
            Configure your license, connect Telegram, and monitor system status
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

        {/* Tabs */}
        <Tabs
          defaultValue="license"
          value={activeTab}
          onValueChange={setActiveTab}
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="license">License Key</TabsTrigger>
            <TabsTrigger value="telegram">Telegram Connection</TabsTrigger>
            <TabsTrigger value="status">Application Status</TabsTrigger>
          </TabsList>

          {/* Tab 1: License Key */}
          <TabsContent value="license" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  License Information
                </CardTitle>
                <CardDescription>
                  Your license key is auto-verified. You cannot change it.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* License Key Display */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    License Key (Read-Only)
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={licenseInfo.key}
                      disabled
                      className="bg-muted cursor-not-allowed"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={copyLicenseKey}
                    >
                      {copied ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {/* Status Grid */}
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Verification Status */}
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            Verification Status
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                              licenseInfo.status === "verified"
                                ? "bg-success/10 text-success"
                                : "bg-warning/10 text-warning",
                            )}
                          >
                            {licenseInfo.status === "verified" ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <AlertCircle className="h-3 w-3" />
                            )}
                            {licenseInfo.status.charAt(0).toUpperCase() +
                              licenseInfo.status.slice(1)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Package Info */}
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Package</p>
                        <p className="text-lg font-semibold">
                          {licenseInfo.package}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Expiry Date */}
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          Expiry Date
                        </p>
                        <p className="text-lg font-semibold">
                          {licenseInfo.expiryDate}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Account Usage */}
                  <Card className="bg-card/50">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          Account Usage
                        </p>
                        <p className="text-lg font-semibold">
                          {licenseInfo.accountsUsed}/{licenseInfo.maxAccounts}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Alert className="border-success bg-success/10">
                  <CheckCircle className="h-4 w-4 text-success" />
                  <AlertDescription className="text-success">
                    License verified and active. Your system is authorized to
                    operate.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 2: Telegram Connection */}
          <TabsContent value="telegram" className="space-y-4">
            {/* Step 1: Phone Number */}
            {telegramStep === "phone" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    Enter Your Telegram Phone Number
                  </CardTitle>
                  <CardDescription>
                    You'll receive an OTP code via Telegram. Use the same phone
                    number as your Telegram account.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePhoneSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Phone Number
                      </label>
                      <Input
                        type="tel"
                        placeholder="+1234567890"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={loading}
                        required
                      />
                      <p className="text-xs text-muted-foreground">
                        Include country code (e.g., +1 for USA)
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
            {telegramStep === "otp" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5" />
                    Verify Your OTP Code
                  </CardTitle>
                  <CardDescription>
                    Check your Telegram chat for the verification code.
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
                    <div className="flex gap-3">
                      <Button
                        type="submit"
                        disabled={loading || !otp}
                        className="flex-1 gradient-primary text-white"
                      >
                        {loading ? <LoadingSpinner /> : null}
                        {loading ? "Verifying..." : "Verify OTP"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setTelegramStep("phone")}
                        disabled={loading}
                      >
                        Back
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Review */}
            {telegramStep === "review" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-success" />
                    Review Connection
                  </CardTitle>
                  <CardDescription>
                    Your Telegram account has been successfully verified.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <Alert className="border-success bg-success/10">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <AlertDescription className="text-success">
                      Telegram authentication successful! Click "Finish" to
                      proceed to channel selection.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Connected Phone</p>
                    <p className="rounded-lg bg-muted p-3 font-mono text-sm">
                      {phone.replace(/\d(?=\d{3})/g, "*")}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      onClick={handleTelegramFinish}
                      disabled={loading}
                      className="flex-1 gradient-primary text-white"
                    >
                      {loading ? (
                        <LoadingSpinner />
                      ) : (
                        <CheckCircle className="mr-2 h-4 w-4" />
                      )}
                      Finish
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleTelegramCancel}
                      disabled={loading}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Tab 3: Application Status */}
          <TabsContent value="status" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Application Status
                </CardTitle>
                <CardDescription>
                  System automatically detects the status of all components.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Telegram Status */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Phone className="h-5 w-5" />
                      <span className="font-medium">Telegram Connection</span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                        getStatusBgColor(appStatus.telegram),
                        getStatusColor(appStatus.telegram),
                      )}
                    >
                      {appStatus.telegram === "connected" ? (
                        <Check className="h-3 w-3" />
                      ) : appStatus.telegram === "disconnected" ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      {appStatus.telegram.charAt(0).toUpperCase() +
                        appStatus.telegram.slice(1)}
                    </span>
                  </div>
                </div>

                {/* MT5 Status */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5" />
                      <span className="font-medium">MetaTrader 5</span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                        getStatusBgColor(appStatus.mt5),
                        getStatusColor(appStatus.mt5),
                      )}
                    >
                      {appStatus.mt5 === "connected" ? (
                        <Check className="h-3 w-3" />
                      ) : appStatus.mt5 === "disconnected" ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      {appStatus.mt5.charAt(0).toUpperCase() +
                        appStatus.mt5.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Python Backend Status */}
                <div className="space-y-2 rounded-lg border border-border p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      <span className="font-medium">Python Backend</span>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold",
                        getStatusBgColor(appStatus.pythonBackend),
                        getStatusColor(appStatus.pythonBackend),
                      )}
                    >
                      {appStatus.pythonBackend === "online" ? (
                        <Check className="h-3 w-3" />
                      ) : appStatus.pythonBackend === "offline" ? (
                        <AlertCircle className="h-3 w-3" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      {appStatus.pythonBackend.charAt(0).toUpperCase() +
                        appStatus.pythonBackend.slice(1)}
                    </span>
                  </div>
                </div>

                {/* Last Check */}
                <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                  <span className="text-sm text-muted-foreground">
                    Last Status Check
                  </span>
                  <span className="text-sm font-medium">
                    {new Date(appStatus.lastCheck).toLocaleTimeString()}
                  </span>
                </div>

                {/* Refresh Button */}
                <Button
                  onClick={checkApplicationStatus}
                  variant="outline"
                  className="w-full"
                >
                  Refresh Status
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
