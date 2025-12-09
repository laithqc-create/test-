import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  CreditCard,
  Coins,
  Smartphone,
  Check,
  ArrowLeft,
  Lock,
} from "lucide-react";

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const planName = location.state?.plan || "Professional";

  const [paymentMethod, setPaymentMethod] = useState<
    "card" | "usdt" | "wallet" | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    billingAddress: "",
  });

  const plan = {
    Professional: {
      name: "Professional Plan",
      price: 79,
      period: "month",
      features: [
        "Up to 50 Telegram channels",
        "Advanced signal parsing",
        "MT5 & MT4 support",
        "Priority support",
      ],
    },
  };

  const planDetails = plan[planName as keyof typeof plan] || plan.Professional;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate payment processing
    setTimeout(() => {
      setLoading(false);
      navigate("/payment-success");
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <Link
          to="/pricing"
          className="flex items-center gap-2 text-primary hover:underline mb-8 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Pricing
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="p-8 sticky top-8">
              <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

              <div className="space-y-6">
                {/* Plan Details */}
                <div className="space-y-4 border-b border-border pb-6">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Plan</p>
                    <h3 className="text-xl font-bold">{planDetails.name}</h3>
                  </div>

                  <ul className="space-y-2">
                    {planDetails.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>${planDetails.price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax (0%)</span>
                    <span>$0.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-border">
                    <span>Total</span>
                    <span>${planDetails.price.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Charged{" "}
                    {planDetails.period === "month" ? "monthly" : "annually"}
                  </p>
                </div>

                {/* Security Badge */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-4 border-t border-border">
                  <Lock className="h-4 w-4" />
                  <span>Secure payment powered by Stripe</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Payment Form */}
          <div className="lg:col-span-2">
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6">Choose Payment Method</h2>

              {/* Payment Method Selection */}
              <div className="grid gap-4 mb-8">
                <button
                  onClick={() => setPaymentMethod("card")}
                  className={`relative p-6 rounded-lg border-2 transition-all ${
                    paymentMethod === "card"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                      <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">Credit Card</h3>
                      <p className="text-sm text-muted-foreground">
                        Visa, Mastercard, American Express
                      </p>
                    </div>
                  </div>
                  {paymentMethod === "card" && (
                    <Check className="absolute top-4 right-4 h-5 w-5 text-primary" />
                  )}
                </button>

                <button
                  onClick={() => setPaymentMethod("usdt")}
                  className={`relative p-6 rounded-lg border-2 transition-all ${
                    paymentMethod === "usdt"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                      <Coins className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">USDT Cryptocurrency</h3>
                      <p className="text-sm text-muted-foreground">
                        Ethereum, TRON, Polygon
                      </p>
                    </div>
                  </div>
                  {paymentMethod === "usdt" && (
                    <Check className="absolute top-4 right-4 h-5 w-5 text-primary" />
                  )}
                </button>

                <button
                  onClick={() => setPaymentMethod("wallet")}
                  className={`relative p-6 rounded-lg border-2 transition-all ${
                    paymentMethod === "wallet"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                      <Smartphone className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">Mobile Wallet</h3>
                      <p className="text-sm text-muted-foreground">
                        Apple Pay, Google Pay, Alipay
                      </p>
                    </div>
                  </div>
                  {paymentMethod === "wallet" && (
                    <Check className="absolute top-4 right-4 h-5 w-5 text-primary" />
                  )}
                </button>
              </div>

              {/* Payment Form */}
              {paymentMethod === "card" && (
                <form
                  onSubmit={handlePayment}
                  className="space-y-6 pt-8 border-t border-border"
                >
                  {/* Cardholder Name */}
                  <div>
                    <label className="text-sm font-medium">
                      Cardholder Name
                    </label>
                    <Input
                      type="text"
                      name="cardholderName"
                      placeholder="John Doe"
                      value={formData.cardholderName}
                      onChange={handleInputChange}
                      className="mt-2"
                      required
                    />
                  </div>

                  {/* Card Number */}
                  <div>
                    <label className="text-sm font-medium">Card Number</label>
                    <Input
                      type="text"
                      name="cardNumber"
                      placeholder="4242 4242 4242 4242"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      maxLength={19}
                      className="mt-2 font-mono"
                      required
                    />
                  </div>

                  {/* Expiry & CVV */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Expiry Date</label>
                      <Input
                        type="text"
                        name="expiryDate"
                        placeholder="MM/YY"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        maxLength={5}
                        className="mt-2 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">CVV</label>
                      <Input
                        type="text"
                        name="cvv"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        maxLength={4}
                        className="mt-2 font-mono"
                        required
                      />
                    </div>
                  </div>

                  {/* Billing Address */}
                  <div>
                    <label className="text-sm font-medium">
                      Billing Address
                    </label>
                    <Input
                      type="text"
                      name="billingAddress"
                      placeholder="123 Main St, City, Country"
                      value={formData.billingAddress}
                      onChange={handleInputChange}
                      className="mt-2"
                      required
                    />
                  </div>

                  {/* Payment Button */}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 mt-8"
                    disabled={loading}
                  >
                    {loading
                      ? "Processing Payment..."
                      : `Pay $${planDetails.price.toFixed(2)}`}
                  </Button>
                </form>
              )}

              {paymentMethod === "usdt" && (
                <div className="pt-8 border-t border-border space-y-6">
                  <div className="bg-blue-50 dark:bg-blue-950/20 p-6 rounded-lg border border-blue-200 dark:border-blue-900">
                    <h3 className="font-semibold mb-2">
                      Send USDT to Continue
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Send exactly 79 USDT to the address below. Your
                      subscription will be activated automatically.
                    </p>
                    <div className="bg-background p-4 rounded border border-border font-mono text-sm break-all mb-4">
                      0x742d35Cc6634C0532925a3b844Bc972e8c8B21F
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Supported Networks: Ethereum, TRON, Polygon
                    </p>
                  </div>

                  <Button
                    onClick={handlePayment}
                    size="lg"
                    className="w-full bg-green-600 hover:bg-green-700"
                    disabled={loading}
                  >
                    {loading ? "Waiting for Payment..." : "I've Sent the USDT"}
                  </Button>
                </div>
              )}

              {paymentMethod === "wallet" && (
                <div className="pt-8 border-t border-border space-y-6">
                  <div className="bg-purple-50 dark:bg-purple-950/20 p-6 rounded-lg border border-purple-200 dark:border-purple-900">
                    <h3 className="font-semibold mb-2">
                      Complete Payment via Wallet
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Click the button below to complete your payment using your
                      preferred mobile wallet.
                    </p>
                  </div>

                  <Button
                    onClick={handlePayment}
                    size="lg"
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    disabled={loading}
                  >
                    {loading ? "Opening Wallet..." : "Pay with Mobile Wallet"}
                  </Button>
                </div>
              )}

              {/* Terms & Conditions */}
              <p className="text-xs text-muted-foreground text-center mt-8">
                By clicking "Pay", you agree to our{" "}
                <a href="#" className="text-primary hover:underline">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-primary hover:underline">
                  Privacy Policy
                </a>
                . No recurring charges until trial ends.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
