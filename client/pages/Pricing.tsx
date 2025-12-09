import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Check, Zap, Star, Rocket } from "lucide-react";

export default function Pricing() {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">(
    "monthly",
  );

  const plans = [
    {
      name: "Starter",
      description: "Perfect for getting started",
      price: billingPeriod === "monthly" ? 29 : 290,
      period: billingPeriod === "monthly" ? "/month" : "/year",
      features: [
        "Up to 5 Telegram channels",
        "Basic signal detection",
        "MT5 integration",
        "Email support",
        "1 MT5 account",
        "7 days history",
      ],
      popular: false,
      icon: Zap,
    },
    {
      name: "Professional",
      description: "For serious traders",
      price: billingPeriod === "monthly" ? 79 : 790,
      period: billingPeriod === "monthly" ? "/month" : "/year",
      features: [
        "Up to 50 Telegram channels",
        "Advanced signal parsing",
        "MT5 & MT4 support",
        "Priority email & chat support",
        "5 MT5 accounts",
        "30 days history",
        "Custom parsing rules",
        "Risk management tools",
      ],
      popular: true,
      icon: Star,
    },
    {
      name: "Enterprise",
      description: "For professional teams",
      price: billingPeriod === "monthly" ? 199 : 1990,
      period: billingPeriod === "monthly" ? "/month" : "/year",
      features: [
        "Unlimited channels",
        "AI-powered signal parsing",
        "MT5, MT4 & cAlgo support",
        "24/7 dedicated support",
        "Unlimited accounts",
        "Unlimited history",
        "White-label solution",
        "API access",
        "Custom integrations",
        "Advanced analytics",
      ],
      popular: false,
      icon: Rocket,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link
            to="/"
            className="text-primary font-semibold hover:underline text-sm"
          >
            ← Back to Home
          </Link>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-5xl font-bold">Simple, Transparent Pricing</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the perfect plan for your trading needs. All plans include a
            14-day free trial.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-6 mb-12">
          <button
            onClick={() => setBillingPeriod("monthly")}
            className={`text-lg font-medium transition-colors ${
              billingPeriod === "monthly"
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Monthly
          </button>
          <div className="relative h-12 w-24 rounded-full bg-muted p-1">
            <div
              className={`absolute top-1 h-10 w-11 rounded-full bg-primary transition-transform duration-300 ${
                billingPeriod === "annual" ? "translate-x-12" : ""
              }`}
            />
            <button
              onClick={() => setBillingPeriod("monthly")}
              className="relative h-10 w-11 rounded-full"
            />
            <button
              onClick={() => setBillingPeriod("annual")}
              className="relative h-10 w-11 rounded-full"
            />
          </div>
          <button
            onClick={() => setBillingPeriod("annual")}
            className={`text-lg font-medium transition-colors ${
              billingPeriod === "annual"
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Annual
            <span className="ml-2 text-sm text-green-600 dark:text-green-400 font-semibold">
              Save 17%
            </span>
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="grid gap-8 lg:grid-cols-3 mb-12">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <Card
                key={plan.name}
                className={`relative p-8 transition-all duration-300 ${
                  plan.popular
                    ? "border-primary shadow-lg scale-105 lg:scale-100"
                    : "border-border hover:border-primary/50"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="bg-gradient-to-r from-primary to-accent text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Plan Header */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-2xl font-bold">{plan.name}</h3>
                    </div>
                    <p className="text-muted-foreground">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="space-y-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">
                        {plan.period}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Billed{" "}
                      {billingPeriod === "monthly" ? "monthly" : "annually"}
                    </p>
                  </div>

                  {/* CTA Button */}
                  <Link to="/checkout" state={{ plan: plan.name }}>
                    <Button
                      size="lg"
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                    >
                      {plan.popular ? "Get Started" : "Choose Plan"}
                    </Button>
                  </Link>

                  {/* Trial Info */}
                  <p className="text-center text-sm text-muted-foreground">
                    14 days free trial. No credit card required.
                  </p>

                  {/* Features */}
                  <div className="space-y-4 pt-4 border-t border-border">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            {[
              {
                question: "Can I change my plan anytime?",
                answer:
                  "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.",
              },
              {
                question: "What payment methods do you accept?",
                answer:
                  "We accept all major credit cards (Visa, Mastercard), USDT (TRON, Ethereum), and popular mobile wallets.",
              },
              {
                question: "Is there a refund policy?",
                answer:
                  "Yes, we offer a 30-day money-back guarantee if you're not satisfied with our service.",
              },
              {
                question: "Do you offer custom plans?",
                answer:
                  "Yes, for Enterprise customers with special requirements, we can create custom plans. Contact our sales team.",
              },
            ].map((faq, idx) => (
              <div key={idx} className="rounded-lg border border-border p-6">
                <h3 className="font-semibold mb-2">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
