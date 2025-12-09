import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Zap, Send, TrendingUp, Lock, Smartphone, Clock, Download, Users, Copy, Check } from "lucide-react";
import { useState } from "react";

export default function Index() {
  const [affiliateCopied, setAffiliateCopied] = useState(false);
  
  // Mock user data - in production, this would come from auth/API
  const user = {
    name: "John Doe",
    plan: "Pro",
    features: ["Telegram Monitoring", "MT5 Integration", "30 Channels Max", "Email Support"],
  };

  const affiliateLink = `https://signalbot.com?ref=${user.name.toLowerCase().replace(" ", "")}`;
  const botToken = "8236353064:AAHaUpyisBiXEN8aB6MdhQ7KvEF9njzDmF8";

  const handleTelegramLogin = () => {
    window.open(
      "https://web.telegram.org/k/#@Copymatrixbot",
      "_blank",
      "width=800,height=600"
    );
  };

  const handleCopyAffiliate = () => {
    navigator.clipboard.writeText(affiliateLink);
    setAffiliateCopied(true);
    setTimeout(() => setAffiliateCopied(false), 2000);
  };

  const downloads = [
    {
      name: "MT5 EA",
      description: "Expert Advisor for MetaTrader 5",
      icon: Download,
      downloadUrl: "#",
    },
    {
      name: "MT4 EA",
      description: "Expert Advisor for MetaTrader 4",
      icon: Download,
      downloadUrl: "#",
    },
    {
      name: "cBots",
      description: "cAlgo Trading Robots",
      icon: Download,
      downloadUrl: "#",
    },
  ];

  const features = [
    {
      icon: Send,
      title: "Telegram Integration",
      description:
        "Connect your Telegram account to monitor channels and groups for trading signals in real-time.",
    },
    {
      icon: TrendingUp,
      title: "Signal Detection",
      description:
        "Automatically detect and parse BUY/SELL signals with symbols and entry prices from your channels.",
    },
    {
      icon: Lock,
      title: "Secure Connection",
      description:
        "Your credentials stay private. All signals are processed through secure channels with MT5.",
    },
    {
      icon: Smartphone,
      title: "MT5 Integration",
      description:
        "Automatically send detected signals to MetaTrader 5 for instant order execution.",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Welcome Card */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-card/50 p-8">
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground">Welcome back</p>
                <h2 className="text-3xl font-bold">{user.name}</h2>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Current Plan</span>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                    {user.plan}
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Your Plan Includes:</p>
                  <ul className="space-y-1">
                    {user.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Button size="lg" className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
                Upgrade Plan
              </Button>
            </div>
          </div>

          {/* Telegram Connection Card */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-card/50 p-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                  <svg
                    className="h-6 w-6 text-blue-600 dark:text-blue-400"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295-.417 0-.343-.149-.484-.526l-2.27-7.045c-.196-.603.135-.923.923-.923l14.448-5.575c.738-.213.920.185.765.922z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold">Connect Telegram</h3>
              </div>

              <p className="text-muted-foreground">
                Link your Telegram account to start copying signals with our bot{" "}
                <span className="font-semibold text-foreground">@Copymatrixbot</span>
              </p>

              <div className="space-y-3 rounded-lg bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Bot Token</p>
                <p className="font-mono text-xs break-all text-foreground/80">{botToken}</p>
              </div>

              <Button
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={handleTelegramLogin}
              >
                <Send className="mr-2 h-5 w-5" />
                Start Bot
              </Button>
            </div>
          </div>
        </section>

        {/* Downloads & Active Channels Section */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Downloads */}
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">Download Trading Tools</h2>
              <p className="text-muted-foreground">
                Download the Expert Advisors and trading robots for your platform
              </p>
            </div>

            <div className="grid gap-4">
              {downloads.map((download, idx) => {
                const Icon = download.icon;
                return (
                  <div
                    key={idx}
                    className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary hover:shadow-lg"
                  >
                    <div className="absolute -inset-1 bg-gradient-primary opacity-0 transition-opacity duration-300 group-hover:opacity-10" />
                    <div className="relative space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary flex-shrink-0">
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold">{download.name}</h3>
                          <p className="text-sm text-muted-foreground">{download.description}</p>
                        </div>
                      </div>
                      <Button
                        className="w-full"
                        variant="outline"
                        onClick={() => {
                          // In production, this would trigger actual file download
                          const link = document.createElement("a");
                          link.href = download.downloadUrl;
                          link.download = `${download.name.replace(" ", "-").toLowerCase()}.zip`;
                          link.click();
                        }}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Channels Overview */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-card/50 p-8">
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground">Monitoring</p>
                <h2 className="text-4xl font-bold mt-2">8</h2>
                <p className="text-lg text-muted-foreground mt-1">Active Channels</p>
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Signals</span>
                    <span className="text-xl font-bold text-primary">156</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full w-3/4 bg-gradient-to-r from-primary to-accent" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Executed Trades</span>
                  <span className="text-xl font-bold text-green-600 dark:text-green-400">142</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Success Rate</span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">91%</span>
                </div>
              </div>

              <Link to="/channels" className="block">
                <Button className="w-full" variant="outline">
                  View All Channels
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Affiliate Section */}
        <section className="rounded-2xl border border-border bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 p-8 lg:p-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Users className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                <h2 className="text-3xl font-bold">Affiliate Program</h2>
              </div>
              <p className="text-muted-foreground">
                Earn 30% commission on every referral. Share your unique link and start earning today!
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Your Affiliate Link</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={affiliateLink}
                    readOnly
                    className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-sm font-mono text-foreground/80"
                  />
                  <Button
                    onClick={handleCopyAffiliate}
                    variant="outline"
                    className="gap-2"
                  >
                    {affiliateCopied ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-background/50 p-4 border border-border">
                  <p className="text-sm text-muted-foreground">Commission Rate</p>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">30%</p>
                </div>
                <div className="rounded-lg bg-background/50 p-4 border border-border">
                  <p className="text-sm text-muted-foreground">Total Referrals</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <div className="rounded-lg bg-background/50 p-4 border border-border">
                  <p className="text-sm text-muted-foreground">Earnings</p>
                  <p className="text-2xl font-bold">$0.00</p>
                </div>
              </div>
            </div>

            <Link to="/affiliate">
              <Button size="lg" className="w-full bg-amber-600 hover:bg-amber-700">
                View Affiliate Dashboard
              </Button>
            </Link>
          </div>
        </section>

        {/* How It Works */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">How It Works</h2>
            <p className="text-muted-foreground">
              Simple 3-step process to start copying signals
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                step: "1",
                title: "Connect Telegram",
                description:
                  "Login with your Telegram account using your phone number. You'll receive an OTP code via Telegram.",
              },
              {
                step: "2",
                title: "Select Channels",
                description:
                  "Choose which channels and groups you want to monitor for trading signals. Enable/disable anytime.",
              },
              {
                step: "3",
                title: "Auto Execute",
                description:
                  "Signals are automatically detected and sent to MetaTrader 5. Trades execute instantly on your account.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary hover:shadow-lg"
              >
                <div className="absolute -inset-1 bg-gradient-primary opacity-0 transition-opacity duration-300 group-hover:opacity-10" />
                <div className="relative space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold">Key Features</h2>
            <p className="text-muted-foreground">
              Everything you need for automated signal copying
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="flex gap-4 rounded-xl border border-border bg-card/50 p-6"
                >
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Security Info */}
        <section className="rounded-xl gradient-subtle border border-border p-8">
          <div className="flex gap-4">
            <Lock className="h-6 w-6 flex-shrink-0 text-primary" />
            <div className="space-y-2">
              <h3 className="font-semibold">Security & Privacy</h3>
              <p className="text-sm text-muted-foreground">
                Your Telegram credentials are never stored on our servers. We use
                secure socket connections to communicate with MetaTrader 5. All
                signals are processed with encryption and audit logs for compliance.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="rounded-2xl border border-border bg-card p-8 text-center lg:p-12">
          <h2 className="text-3xl font-bold">Ready to Start?</h2>
          <p className="mt-2 text-muted-foreground">
            Begin copying trading signals from Telegram to MetaTrader 5 in minutes.
          </p>
          <Link to="/setup" className="mt-6 inline-block">
            <Button size="lg" className="gradient-primary text-white">
              <Zap className="mr-2 h-5 w-5" />
              Go to Setup
            </Button>
          </Link>
        </section>
      </div>
    </Layout>
  );
}
