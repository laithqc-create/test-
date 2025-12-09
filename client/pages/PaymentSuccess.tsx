import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { CheckCircle2, Mail, Copy, Check, Home } from "lucide-react";

export default function PaymentSuccess() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Simulate email sending
    console.log("Confirmation email would be sent here");
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText("ORDER-2024-0001234");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Success Card */}
        <Card className="p-8 lg:p-12 text-center space-y-8">
          {/* Success Icon */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 animate-pulse rounded-full bg-green-500 blur-xl opacity-30" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 mx-auto">
                <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          {/* Success Message */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold">Payment Successful!</h1>
            <p className="text-lg text-muted-foreground">
              Thank you for your subscription. Your account is now active.
            </p>
          </div>

          {/* Order Details */}
          <div className="space-y-4 bg-muted/50 rounded-lg p-6 text-left">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Order Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">
                    ORDER-2024-0001234
                  </span>
                  <button
                    onClick={handleCopy}
                    className="text-primary hover:text-primary/80"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-semibold">Professional Plan</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Billing Cycle</span>
                <span className="font-semibold">Monthly</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b border-border">
                <span className="text-muted-foreground">Amount Charged</span>
                <span className="font-semibold">$79.00 USD</span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-muted-foreground">Next Billing Date</span>
                <span className="font-semibold">
                  {new Date(
                    Date.now() + 30 * 24 * 60 * 60 * 1000,
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Confirmation Email */}
          <div className="space-y-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
            <div className="flex items-center gap-2 justify-center text-blue-600 dark:text-blue-400">
              <Mail className="h-5 w-5" />
              <p className="font-medium">Confirmation email sent</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Check your email for login credentials and setup instructions
            </p>
          </div>

          {/* What's Next */}
          <div className="space-y-4">
            <h2 className="font-semibold text-lg">What's Next?</h2>
            <ol className="space-y-3 text-left">
              {[
                "Check your email for login credentials",
                "Log in to your SignalBot account",
                "Connect your Telegram account",
                "Select channels to monitor",
                "Start copying trading signals automatically",
              ].map((step, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link to="/" className="flex-1">
              <Button size="lg" variant="outline" className="w-full">
                <Home className="mr-2 h-5 w-5" />
                Back to Home
              </Button>
            </Link>
            <Link to="/setup" className="flex-1">
              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
              >
                Go to Setup
              </Button>
            </Link>
          </div>

          {/* Support Info */}
          <div className="text-sm text-muted-foreground space-y-2 pt-4 border-t border-border">
            <p>Need help? Contact our support team:</p>
            <p>
              <a
                href="mailto:support@signalbot.com"
                className="text-primary hover:underline"
              >
                support@signalbot.com
              </a>
              {" • "}
              <a
                href="https://discord.gg/signalbot"
                className="text-primary hover:underline"
              >
                Discord Community
              </a>
            </p>
          </div>
        </Card>

        {/* Trust Badges */}
        <div className="flex items-center justify-center gap-6 mt-12">
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-1">Secured by</div>
            <p className="font-semibold">Stripe</p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-1">
              SSL Encrypted
            </div>
            <p className="font-semibold">256-bit</p>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="text-center">
            <div className="text-sm text-muted-foreground mb-1">Money-back</div>
            <p className="font-semibold">30 Days</p>
          </div>
        </div>
      </div>
    </div>
  );
}
