/**
 * API Service - All endpoints are placeholders ready for Python backend integration
 *
 * Base URL: http://localhost:8000 (or your Python backend URL)
 * Authentication: Bearer token in Authorization header
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const getAuthToken = () => localStorage.getItem("auth_token");
const getUserEmail = () => localStorage.getItem("user_email");

const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
};

// ============================================================================
// AUTHENTICATION APIs
// ============================================================================

export const authAPI = {
  // POST /auth/register
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) =>
    apiCall("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /auth/login
  login: (data: { email: string; password: string }) =>
    apiCall("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /auth/forgot-password
  forgotPassword: (email: string) =>
    apiCall("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  // POST /auth/reset-password
  resetPassword: (data: { token: string; newPassword: string }) =>
    apiCall("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /auth/logout
  logout: () =>
    apiCall("/auth/logout", {
      method: "POST",
    }),

  // GET /auth/me
  getProfile: () => apiCall("/auth/me"),

  // PUT /auth/profile
  updateProfile: (data: any) =>
    apiCall("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ============================================================================
// LICENSE & SETUP APIs
// ============================================================================

export const licenseAPI = {
  // GET /license/info
  getInfo: () => apiCall("/license/info"),

  // GET /license/verify
  verify: () => apiCall("/license/verify"),

  // POST /license/activate
  activate: (licenseKey: string) =>
    apiCall("/license/activate", {
      method: "POST",
      body: JSON.stringify({ licenseKey }),
    }),

  // POST /license/deactivate
  deactivate: () =>
    apiCall("/license/deactivate", {
      method: "POST",
    }),

  // GET /license/usage
  getUsage: () => apiCall("/license/usage"),
};

// ============================================================================
// TELEGRAM APIs
// ============================================================================

export const telegramAPI = {
  // POST /telegram/initiate-login
  initiateLogin: (phoneNumber: string) =>
    apiCall("/telegram/initiate-login", {
      method: "POST",
      body: JSON.stringify({ phoneNumber }),
    }),

  // POST /telegram/verify-otp
  verifyOTP: (phoneNumber: string, otpCode: string) =>
    apiCall("/telegram/verify-otp", {
      method: "POST",
      body: JSON.stringify({ phoneNumber, otpCode }),
    }),

  // GET /telegram/status
  getStatus: () => apiCall("/telegram/status"),

  // GET /telegram/channels
  getChannels: () => apiCall("/telegram/channels"),

  // POST /telegram/add-channel
  addChannel: (channelData: {
    channelId: string;
    channelName: string;
    channelUsername?: string;
  }) =>
    apiCall("/telegram/add-channel", {
      method: "POST",
      body: JSON.stringify(channelData),
    }),

  // POST /telegram/remove-channel
  removeChannel: (channelId: string) =>
    apiCall("/telegram/remove-channel", {
      method: "POST",
      body: JSON.stringify({ channelId }),
    }),

  // POST /telegram/start-monitoring
  startMonitoring: (channelId: string) =>
    apiCall("/telegram/start-monitoring", {
      method: "POST",
      body: JSON.stringify({ channelId }),
    }),

  // POST /telegram/stop-monitoring
  stopMonitoring: (channelId: string) =>
    apiCall("/telegram/stop-monitoring", {
      method: "POST",
      body: JSON.stringify({ channelId }),
    }),

  // GET /telegram/disconnect
  disconnect: () =>
    apiCall("/telegram/disconnect", {
      method: "POST",
    }),
};

// ============================================================================
// CHANNELS APIs
// ============================================================================

export const channelsAPI = {
  // GET /channels/list
  getList: () => apiCall("/channels/list"),

  // GET /channels/:id
  getById: (channelId: string) => apiCall(`/channels/${channelId}`),

  // POST /channels/create
  create: (data: any) =>
    apiCall("/channels/create", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT /channels/:id
  update: (channelId: string, data: any) =>
    apiCall(`/channels/${channelId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE /channels/:id
  delete: (channelId: string) =>
    apiCall(`/channels/${channelId}`, {
      method: "DELETE",
    }),

  // POST /channels/:id/toggle
  toggleMonitoring: (channelId: string, enabled: boolean) =>
    apiCall(`/channels/${channelId}/toggle`, {
      method: "POST",
      body: JSON.stringify({ enabled }),
    }),

  // GET /channels/:id/stats
  getStats: (channelId: string) => apiCall(`/channels/${channelId}/stats`),

  // POST /channels/bulk-action
  bulkAction: (data: { channelIds: string[]; action: string }) =>
    apiCall("/channels/bulk-action", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ============================================================================
// PARSING RULES APIs
// ============================================================================

export const parsingRulesAPI = {
  // GET /parsing-rules/config
  getConfig: () => apiCall("/parsing-rules/config"),

  // PUT /parsing-rules/config
  updateConfig: (data: any) =>
    apiCall("/parsing-rules/config", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /parsing-rules/keywords
  getKeywords: () => apiCall("/parsing-rules/keywords"),

  // POST /parsing-rules/keywords/add
  addKeyword: (data: { keyword: string; type: string; language?: string }) =>
    apiCall("/parsing-rules/keywords/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // DELETE /parsing-rules/keywords/:id
  removeKeyword: (keywordId: string) =>
    apiCall(`/parsing-rules/keywords/${keywordId}`, {
      method: "DELETE",
    }),

  // GET /parsing-rules/symbols
  getSymbols: () => apiCall("/parsing-rules/symbols"),

  // POST /parsing-rules/symbols/add
  addSymbol: (data: { symbol: string; enabled: boolean }) =>
    apiCall("/parsing-rules/symbols/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT /parsing-rules/symbols/:id
  updateSymbol: (symbolId: string, data: any) =>
    apiCall(`/parsing-rules/symbols/${symbolId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE /parsing-rules/symbols/:id
  removeSymbol: (symbolId: string) =>
    apiCall(`/parsing-rules/symbols/${symbolId}`, {
      method: "DELETE",
    }),

  // GET /parsing-rules/tp-settings
  getTPSettings: () => apiCall("/parsing-rules/tp-settings"),

  // PUT /parsing-rules/tp-settings
  updateTPSettings: (data: any) =>
    apiCall("/parsing-rules/tp-settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /parsing-rules/ignore-rules
  getIgnoreRules: () => apiCall("/parsing-rules/ignore-rules"),

  // POST /parsing-rules/ignore-rules/add
  addIgnoreRule: (data: { rule: string; type: string }) =>
    apiCall("/parsing-rules/ignore-rules/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // DELETE /parsing-rules/ignore-rules/:id
  removeIgnoreRule: (ruleId: string) =>
    apiCall(`/parsing-rules/ignore-rules/${ruleId}`, {
      method: "DELETE",
    }),
};

// ============================================================================
// TRADING RULES APIs
// ============================================================================

export const tradingRulesAPI = {
  // GET /trading-rules/global
  getGlobalConfig: () => apiCall("/trading-rules/global"),

  // PUT /trading-rules/global
  updateGlobalConfig: (data: any) =>
    apiCall("/trading-rules/global", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /trading-rules/channel/:id
  getChannelConfig: (channelId: string) =>
    apiCall(`/trading-rules/channel/${channelId}`),

  // PUT /trading-rules/channel/:id
  updateChannelConfig: (channelId: string, data: any) =>
    apiCall(`/trading-rules/channel/${channelId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /trading-rules/lot-size
  getLotSizeSettings: () => apiCall("/trading-rules/lot-size"),

  // PUT /trading-rules/lot-size
  updateLotSizeSettings: (data: any) =>
    apiCall("/trading-rules/lot-size", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /trading-rules/risk-management
  getRiskManagement: () => apiCall("/trading-rules/risk-management"),

  // PUT /trading-rules/risk-management
  updateRiskManagement: (data: any) =>
    apiCall("/trading-rules/risk-management", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /trading-rules/limits
  getLimits: () => apiCall("/trading-rules/limits"),

  // PUT /trading-rules/limits
  updateLimits: (data: any) =>
    apiCall("/trading-rules/limits", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /trading-rules/filters
  getFilters: () => apiCall("/trading-rules/filters"),

  // PUT /trading-rules/filters
  updateFilters: (data: any) =>
    apiCall("/trading-rules/filters", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ============================================================================
// SIGNALS APIs
// ============================================================================

export const signalsAPI = {
  // GET /signals/list
  getList: (filters?: {
    channelId?: string;
    status?: string;
    limit?: number;
  }) =>
    apiCall(
      `/signals/list${
        filters ? "?" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),

  // GET /signals/:id
  getById: (signalId: string) => apiCall(`/signals/${signalId}`),

  // GET /signals/stats
  getStats: () => apiCall("/signals/stats"),

  // GET /signals/channel/:id
  getByChannel: (channelId: string) => apiCall(`/signals/channel/${channelId}`),

  // POST /signals/test
  testSignal: (data: any) =>
    apiCall("/signals/test", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /signals/:id/execute
  executeSignal: (signalId: string) =>
    apiCall(`/signals/${signalId}/execute`, {
      method: "POST",
    }),

  // POST /signals/:id/skip
  skipSignal: (signalId: string) =>
    apiCall(`/signals/${signalId}/skip`, {
      method: "POST",
    }),

  // GET /signals/history
  getHistory: (filters?: any) =>
    apiCall(
      `/signals/history${
        filters ? "?" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),
};

// ============================================================================
// TRADING ACCOUNTS (MT5/MT4) APIs
// ============================================================================

export const accountsAPI = {
  // GET /accounts/list
  getList: () => apiCall("/accounts/list"),

  // POST /accounts/add
  add: (data: {
    accountNumber: string;
    accountPassword: string;
    server: string;
    platform: "mt5" | "mt4";
  }) =>
    apiCall("/accounts/add", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // PUT /accounts/:id
  update: (accountId: string, data: any) =>
    apiCall(`/accounts/${accountId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // DELETE /accounts/:id
  remove: (accountId: string) =>
    apiCall(`/accounts/${accountId}`, {
      method: "DELETE",
    }),

  // POST /accounts/:id/test
  testConnection: (accountId: string) =>
    apiCall(`/accounts/${accountId}/test`, {
      method: "POST",
    }),

  // GET /accounts/:id/status
  getStatus: (accountId: string) => apiCall(`/accounts/${accountId}/status`),

  // GET /accounts/:id/balance
  getBalance: (accountId: string) => apiCall(`/accounts/${accountId}/balance`),
};

// ============================================================================
// PAYMENT APIs
// ============================================================================

export const paymentAPI = {
  // POST /payments/create-checkout
  createCheckout: (data: {
    planId: string;
    paymentMethod: "card" | "usdt" | "wallet";
    billingPeriod: "monthly" | "annual";
  }) =>
    apiCall("/payments/create-checkout", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /payments/process-card
  processCard: (data: {
    sessionId: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardholderName: string;
    billingAddress: string;
  }) =>
    apiCall("/payments/process-card", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /payments/process-usdt
  processUSDT: (data: {
    sessionId: string;
    txHash: string;
    networkChain: "ethereum" | "tron" | "polygon";
  }) =>
    apiCall("/payments/process-usdt", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /payments/process-wallet
  processWallet: (data: {
    sessionId: string;
    walletProvider: "apple" | "google" | "alipay";
    walletToken: string;
  }) =>
    apiCall("/payments/process-wallet", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // GET /payments/history
  getHistory: () => apiCall("/payments/history"),

  // GET /payments/:id
  getDetails: (paymentId: string) => apiCall(`/payments/${paymentId}`),

  // POST /payments/:id/verify
  verify: (paymentId: string) =>
    apiCall(`/payments/${paymentId}/verify`, {
      method: "POST",
    }),

  // POST /payments/webhook
  webhook: (data: any) =>
    apiCall("/payments/webhook", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ============================================================================
// SUBSCRIPTION APIs
// ============================================================================

export const subscriptionAPI = {
  // GET /subscription/current
  getCurrent: () => apiCall("/subscription/current"),

  // POST /subscription/upgrade
  upgrade: (data: { planId: string; billingPeriod: string }) =>
    apiCall("/subscription/upgrade", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /subscription/downgrade
  downgrade: (data: { planId: string }) =>
    apiCall("/subscription/downgrade", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // POST /subscription/cancel
  cancel: () =>
    apiCall("/subscription/cancel", {
      method: "POST",
    }),

  // GET /subscription/invoices
  getInvoices: () => apiCall("/subscription/invoices"),

  // GET /subscription/invoices/:id
  getInvoice: (invoiceId: string) =>
    apiCall(`/subscription/invoices/${invoiceId}`),
};

// ============================================================================
// AFFILIATE APIs
// ============================================================================

export const affiliateAPI = {
  // GET /affiliate/profile
  getProfile: () => apiCall("/affiliate/profile"),

  // GET /affiliate/referrals
  getReferrals: () => apiCall("/affiliate/referrals"),

  // GET /affiliate/earnings
  getEarnings: () => apiCall("/affiliate/earnings"),

  // GET /affiliate/stats
  getStats: () => apiCall("/affiliate/stats"),

  // POST /affiliate/withdrawal-request
  requestWithdrawal: (data: { amount: number; bankAccount?: any }) =>
    apiCall("/affiliate/withdrawal-request", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // GET /affiliate/withdrawal-history
  getWithdrawalHistory: () => apiCall("/affiliate/withdrawal-history"),

  // POST /affiliate/track-referral
  trackReferral: (referralToken: string) =>
    apiCall("/affiliate/track-referral", {
      method: "POST",
      body: JSON.stringify({ referralToken }),
    }),
};

// ============================================================================
// SYSTEM & MONITORING APIs
// ============================================================================

export const systemAPI = {
  // GET /system/health
  getHealth: () => apiCall("/system/health"),

  // GET /system/status
  getStatus: () => apiCall("/system/status"),

  // GET /system/logs
  getLogs: (filters?: any) =>
    apiCall(
      `/system/logs${
        filters ? "?" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),

  // GET /system/performance
  getPerformance: () => apiCall("/system/performance"),

  // POST /system/restart
  restart: () =>
    apiCall("/system/restart", {
      method: "POST",
    }),

  // GET /system/config
  getConfig: () => apiCall("/system/config"),

  // PUT /system/config
  updateConfig: (data: any) =>
    apiCall("/system/config", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GET /system/notifications
  getNotifications: () => apiCall("/system/notifications"),

  // POST /system/notifications/:id/read
  markNotificationRead: (notificationId: string) =>
    apiCall(`/system/notifications/${notificationId}/read`, {
      method: "POST",
    }),
};

// ============================================================================
// ANALYTICS APIs
// ============================================================================

export const analyticsAPI = {
  // GET /analytics/dashboard
  getDashboard: () => apiCall("/analytics/dashboard"),

  // GET /analytics/trades
  getTrades: (filters?: any) =>
    apiCall(
      `/analytics/trades${
        filters ? "?" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),

  // GET /analytics/performance
  getPerformance: (period?: string) =>
    apiCall(`/analytics/performance${period ? `?period=${period}` : ""}`),

  // GET /analytics/profit-loss
  getProfitLoss: (filters?: any) =>
    apiCall(
      `/analytics/profit-loss${
        filters ? "?" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),

  // GET /analytics/signals-accuracy
  getSignalsAccuracy: () => apiCall("/analytics/signals-accuracy"),

  // GET /analytics/channel-performance
  getChannelPerformance: () => apiCall("/analytics/channel-performance"),

  // GET /analytics/risk-analysis
  getRiskAnalysis: () => apiCall("/analytics/risk-analysis"),

  // GET /analytics/export
  export: (format: "csv" | "pdf" | "json", filters?: any) =>
    apiCall(
      `/analytics/export?format=${format}${
        filters ? "&" + new URLSearchParams(filters as any).toString() : ""
      }`,
    ),
};
