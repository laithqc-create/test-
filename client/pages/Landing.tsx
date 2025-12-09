import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Zap,
  Send,
  TrendingUp,
  Lock,
  Smartphone,
  Users,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function Landing() {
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">SignalBot</h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-muted-foreground hover:text-foreground transition"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-muted-foreground hover:text-foreground transition"
            >
              Pricing
            </a>
            <a
              href="#faq"
              className="text-muted-foreground hover:text-foreground transition"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <Zap className="h-4 w-4" />
                  Now Live - Start Your Free Trial
                </div>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  Copy Trading Signals
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {" "}
                    from Telegram
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-lg">
                  Automatically detect trading signals from Telegram channels
                  and execute them on MetaTrader 5 in real-time. No manual
                  copying required.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
                  >
                    Start Free Trial
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/pricing">
                  <Button size="lg" variant="outline">
                    View Pricing
                  </Button>
                </Link>
              </div>

              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  ✓ 14-day free trial • No credit card required • Cancel anytime
                </p>
                <div className="flex items-center gap-8">
                  <div>
                    <p className="text-2xl font-bold">10K+</p>
                    <p className="text-xs text-muted-foreground">
                      Active Users
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">$2M+</p>
                    <p className="text-xs text-muted-foreground">
                      Signals Copied
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">98%</p>
                    <p className="text-xs text-muted-foreground">Uptime</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-20 blur-3xl" />
              <div className="relative rounded-2xl border border-border bg-card p-8 space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-primary uppercase tracking-wider">
                    Platform Dashboard
                  </p>
                  <p className="font-semibold">Real-time signal monitoring</p>
                </div>

                <div className="space-y-3">
                  {[
                    { label: "Active Channels", value: "8" },
                    { label: "Today's Signals", value: "12" },
                    { label: "Executed Trades", value: "11" },
                    { label: "Win Rate", value: "91%" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex justify-between items-center py-2 border-b border-border"
                    >
                      <span className="text-sm text-muted-foreground">
                        {stat.label}
                      </span>
                      <span className="font-bold">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started in 3 simple steps
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {[
              {
                step: "1",
                title: "Sign Up",
                description:
                  "Create your account and connect your Telegram account using your phone number.",
              },
              {
                step: "2",
                title: "Select Channels",
                description:
                  "Choose which Telegram channels you want to monitor for trading signals.",
              },
              {
                step: "3",
                title: "Auto Execute",
                description:
                  "Signals are automatically detected and sent to MetaTrader 5 for execution.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-8 hover:border-primary hover:shadow-lg transition-all"
              >
                <div className="absolute -inset-1 bg-gradient-primary opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="relative space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-lg">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="py-20 bg-card/50 border-t border-border"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need for automated signal copying
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="flex gap-4 rounded-xl border border-border bg-background p-6 hover:bg-card/50 transition"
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
        </div>
      </section>

      {/* Pricing Preview */}
      <section id="pricing" className="py-20 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Simple Transparent Pricing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              All plans include a 14-day free trial. No credit card required to
              start.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3 mb-12">
            {[
              {
                name: "Starter",
                price: "$29",
                features: ["5 Channels", "Basic Signals", "Email Support"],
              },
              {
                name: "Professional",
                price: "$79",
                popular: true,
                features: [
                  "50 Channels",
                  "Advanced Signals",
                  "Priority Support",
                  "Custom Rules",
                ],
              },
              {
                name: "Enterprise",
                price: "$199",
                features: [
                  "Unlimited",
                  "AI Parsing",
                  "24/7 Support",
                  "API Access",
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-xl border-2 p-8 ${
                  plan.popular
                    ? "border-primary bg-card"
                    : "border-border bg-background"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-accent text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Most Popular
                    </div>
                  </div>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className="text-3xl font-bold mb-6">{plan.price}/mo</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link to="/pricing" className="block">
                  <Button
                    className="w-full"
                    variant={plan.popular ? "default" : "outline"}
                  >
                    Choose Plan
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/pricing">
              <Button size="lg" variant="outline">
                View Full Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-card/50 border-t border-border">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            {[
              {
                q: "Do I need to pay to start?",
                a: "No! Get 14 days free to try all features. No credit card required.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit cards, USDT cryptocurrency, and mobile wallets.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Yes, cancel your subscription anytime with one click. No hidden fees.",
              },
              {
                q: "Is my data secure?",
                a: "Absolutely. We use 256-bit encryption and never store your Telegram credentials.",
              },
            ].map((faq, idx) => (
              <div key={idx} className="rounded-lg border border-border p-6">
                <h3 className="font-semibold mb-2">{faq.q}</h3>
                <p className="text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <h2 className="text-4xl font-bold">
            Ready to Start Copying Signals?
          </h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of traders using SignalBot to automate their trading.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90"
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline">
                Sign In
              </Button>
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            ✓ 14-day free trial • ✓ No credit card required • ✓ Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-4 mb-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-5 w-5 text-primary" />
                <span className="font-semibold">SignalBot</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Telegram Signal Copier for MetaTrader
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="/pricing"
                    className="hover:text-foreground transition"
                  >
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Security
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition">
                    Disclaimer
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-8 flex flex-col sm:flex-row justify-between items-center text-sm text-muted-foreground">
            <p>© 2024 SignalBot. All rights reserved.</p>
            <div className="flex gap-6 mt-4 sm:mt-0">
              <a href="#" className="hover:text-foreground transition">
                Twitter
              </a>
              <a href="#" className="hover:text-foreground transition">
                Discord
              </a>
              <a href="#" className="hover:text-foreground transition">
                Telegram
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
