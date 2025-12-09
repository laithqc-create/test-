import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Copy, Check, TrendingUp, Users, DollarSign, Share2 } from "lucide-react";
import { useState } from "react";

export default function Affiliate() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Mock affiliate data
  const affiliateData = {
    totalReferrals: 12,
    totalEarnings: 3600,
    pendingEarnings: 450,
    commissionRate: 30,
    link: "https://signalbot.com?ref=johndoe",
  };

  const referrals = [
    {
      id: "1",
      name: "Ahmed Hassan",
      email: "ahmed@example.com",
      plan: "Pro",
      status: "Active",
      joinDate: "2024-01-15",
      earnings: 300,
    },
    {
      id: "2",
      name: "Fatima Ali",
      email: "fatima@example.com",
      plan: "Standard",
      status: "Active",
      joinDate: "2024-01-20",
      earnings: 150,
    },
    {
      id: "3",
      name: "Mohammed Khan",
      email: "mohammed@example.com",
      plan: "Pro",
      status: "Active",
      joinDate: "2024-02-01",
      earnings: 300,
    },
    {
      id: "4",
      name: "Layla Omar",
      email: "layla@example.com",
      plan: "Basic",
      status: "Inactive",
      joinDate: "2024-02-10",
      earnings: 0,
    },
  ];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Affiliate Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your referrals and track your earnings
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 lg:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Referrals</p>
                <p className="text-3xl font-bold">{affiliateData.totalReferrals}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Total Earnings</p>
                <p className="text-3xl font-bold">${affiliateData.totalEarnings}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Pending Earnings</p>
                <p className="text-3xl font-bold">${affiliateData.pendingEarnings}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <TrendingUp className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Commission Rate</p>
                <p className="text-3xl font-bold">{affiliateData.commissionRate}%</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <Share2 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Affiliate Link Section */}
        <Card className="p-6 lg:p-8">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold">Your Affiliate Link</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Share this link to earn 30% commission on every referral
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={affiliateData.link}
                readOnly
                className="flex-1 rounded-lg border border-border bg-muted px-4 py-3 text-sm font-mono text-foreground"
              />
              <Button
                onClick={() => handleCopy(affiliateData.link, "affiliate-link")}
                variant="outline"
                className="gap-2"
              >
                {copiedId === "affiliate-link" ? (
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

            <div className="grid gap-4 sm:grid-cols-2">
              <Button className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90">
                Share on Telegram
              </Button>
              <Button variant="outline">Share on Social Media</Button>
            </div>
          </div>
        </Card>

        {/* Referrals Table */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">Your Referrals</h2>
          
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Plan</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Join Date</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((referral) => (
                  <tr
                    key={referral.id}
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-medium">{referral.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {referral.email}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="inline-flex items-center rounded-full bg-blue-100 dark:bg-blue-900/30 px-3 py-1 text-xs font-medium text-blue-700 dark:text-blue-400">
                        {referral.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          referral.status === "Active"
                            ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400"
                        }`}
                      >
                        {referral.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {referral.joinDate}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold">
                      ${referral.earnings}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Withdrawal Section */}
        <Card className="p-6 lg:p-8 border-amber-200 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-950/20">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold">Withdraw Earnings</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Withdraw your pending earnings. Minimum withdrawal amount: $50
              </p>
            </div>

            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium">Pending Amount</label>
                <div className="mt-2 text-3xl font-bold text-amber-600 dark:text-amber-400">
                  ${affiliateData.pendingEarnings}
                </div>
              </div>
              <Button
                size="lg"
                className="bg-amber-600 hover:bg-amber-700"
                disabled={affiliateData.pendingEarnings < 50}
              >
                Withdraw
              </Button>
            </div>
          </div>
        </Card>

        {/* How It Works */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">How Affiliate Program Works</h2>
          
          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                step: "1",
                title: "Share Your Link",
                description:
                  "Copy and share your unique affiliate link with your network on any platform.",
              },
              {
                step: "2",
                title: "Get Referrals",
                description:
                  "When someone signs up using your link, they are tracked as your referral.",
              },
              {
                step: "3",
                title: "Earn Commission",
                description:
                  "You earn 30% commission on every referral's subscription for life.",
              },
            ].map((item) => (
              <Card key={item.step} className="p-6">
                <div className="space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
