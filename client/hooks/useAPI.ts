import { useState, useCallback, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import * as API from "@/lib/api";

/**
 * Generic async data hook
 * Usage: const { data, loading, error } = useAsync(() => API.authAPI.getProfile())
 */
export function useAsync<T>(
  asyncFunction: () => Promise<T>,
  immediate: boolean = true,
) {
  const [status, setStatus] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setStatus("pending");
    setData(null);
    setError(null);

    try {
      const response = await asyncFunction();
      setData(response);
      setStatus("success");
      return response;
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error));
      setError(err);
      setStatus("error");
      throw err;
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return {
    execute,
    status,
    data,
    loading: status === "pending",
    error,
  };
}

/**
 * Authentication hook
 * Usage: const { login, register, logout, user, isAuthenticated } = useAuth()
 */
export function useAuth() {
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      try {
        const response = await API.authAPI.login({ email, password });
        localStorage.setItem("auth_token", response.token);
        localStorage.setItem("user_email", email);
        setUser(response.user);
        toast({
          title: "Success",
          description: "Logged in successfully",
        });
        return response;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Login failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const register = useCallback(
    async (data: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
    }) => {
      setIsLoading(true);
      try {
        const response = await API.authAPI.register(data);
        localStorage.setItem("auth_token", response.token);
        localStorage.setItem("user_email", data.email);
        setUser(response.user);
        toast({
          title: "Success",
          description: "Account created successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Registration failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const logout = useCallback(async () => {
    try {
      await API.authAPI.logout();
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_email");
      setUser(null);
      toast({
        title: "Success",
        description: "Logged out successfully",
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
  }, [toast]);

  const getProfile = useCallback(async () => {
    try {
      const response = await API.authAPI.getProfile();
      setUser(response.user);
      return response;
    } catch (error) {
      console.error("Failed to get profile:", error);
    }
  }, []);

  return {
    user,
    isLoading,
    login,
    register,
    logout,
    getProfile,
    isAuthenticated: !!localStorage.getItem("auth_token"),
  };
}

/**
 * Telegram integration hook
 * Usage: const { initiateLogin, verifyOTP, getChannels } = useTelegram()
 */
export function useTelegram() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<any>(null);

  const initiateLogin = useCallback(
    async (phoneNumber: string) => {
      setIsLoading(true);
      try {
        const response = await API.telegramAPI.initiateLogin(phoneNumber);
        toast({
          title: "OTP Sent",
          description: "Check your Telegram app for the code",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Login initiation failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const verifyOTP = useCallback(
    async (phoneNumber: string, otpCode: string) => {
      setIsLoading(true);
      try {
        const response = await API.telegramAPI.verifyOTP(phoneNumber, otpCode);
        toast({
          title: "Success",
          description: "Telegram account verified",
        });
        setTelegramStatus(response);
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "OTP verification failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const getChannels = useCallback(async () => {
    try {
      return await API.telegramAPI.getChannels();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to get channels";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
      throw error;
    }
  }, [toast]);

  const addChannel = useCallback(
    async (channelData: any) => {
      try {
        const response = await API.telegramAPI.addChannel(channelData);
        toast({
          title: "Success",
          description: "Channel added successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to add channel";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [toast],
  );

  return {
    isLoading,
    telegramStatus,
    initiateLogin,
    verifyOTP,
    getChannels,
    addChannel,
  };
}

/**
 * Channels management hook
 * Usage: const { channels, addChannel, removeChannel } = useChannels()
 */
export function useChannels() {
  const { toast } = useToast();
  const [channels, setChannels] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadChannels = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await API.channelsAPI.getList();
      setChannels(response.channels || []);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load channels";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const addChannel = useCallback(
    async (channelData: any) => {
      try {
        const response = await API.channelsAPI.create(channelData);
        setChannels([...channels, response]);
        toast({
          title: "Success",
          description: "Channel added successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to add channel";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [channels, toast],
  );

  const removeChannel = useCallback(
    async (channelId: string) => {
      try {
        await API.channelsAPI.delete(channelId);
        setChannels(channels.filter((c) => c.id !== channelId));
        toast({
          title: "Success",
          description: "Channel removed successfully",
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to remove channel";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [channels, toast],
  );

  const toggleMonitoring = useCallback(
    async (channelId: string, enabled: boolean) => {
      try {
        await API.channelsAPI.toggleMonitoring(channelId, enabled);
        setChannels(
          channels.map((c) =>
            c.id === channelId ? { ...c, isMonitoring: enabled } : c,
          ),
        );
        toast({
          title: "Success",
          description: enabled
            ? "Channel monitoring started"
            : "Channel monitoring stopped",
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Toggle failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [channels, toast],
  );

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  return {
    channels,
    isLoading,
    loadChannels,
    addChannel,
    removeChannel,
    toggleMonitoring,
  };
}

/**
 * Trading Rules hook
 * Usage: const { rules, updateRules } = useTradingRules()
 */
export function useTradingRules() {
  const { toast } = useToast();
  const [rules, setRules] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadRules = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await API.tradingRulesAPI.getGlobalConfig();
      setRules(response);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load rules";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateRules = useCallback(
    async (newRules: any) => {
      try {
        const response = await API.tradingRulesAPI.updateGlobalConfig(newRules);
        setRules(response.config || newRules);
        toast({
          title: "Success",
          description: "Trading rules updated successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to update rules";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [toast],
  );

  useEffect(() => {
    loadRules();
  }, [loadRules]);

  return {
    rules,
    isLoading,
    updateRules,
  };
}

/**
 * Signals monitoring hook
 * Usage: const { signals, executeSignal } = useSignals()
 */
export function useSignals() {
  const { toast } = useToast();
  const [signals, setSignals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadSignals = useCallback(
    async (filters?: any) => {
      setIsLoading(true);
      try {
        const response = await API.signalsAPI.getList(filters);
        setSignals(response.signals || []);
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load signals";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const executeSignal = useCallback(
    async (signalId: string) => {
      try {
        const response = await API.signalsAPI.executeSignal(signalId);
        setSignals(
          signals.map((s) =>
            s.id === signalId ? { ...s, status: "executed" } : s,
          ),
        );
        toast({
          title: "Success",
          description: "Signal executed successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to execute signal";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [signals, toast],
  );

  useEffect(() => {
    loadSignals();
    // Poll for new signals every 5 seconds
    const interval = setInterval(() => loadSignals(), 5000);
    return () => clearInterval(interval);
  }, [loadSignals]);

  return {
    signals,
    isLoading,
    loadSignals,
    executeSignal,
  };
}

/**
 * Payment hook
 * Usage: const { createCheckout, processCard } = usePayment()
 */
export function usePayment() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const createCheckout = useCallback(
    async (data: any) => {
      setIsLoading(true);
      try {
        const response = await API.paymentAPI.createCheckout(data);
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Checkout creation failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  const processCard = useCallback(
    async (data: any) => {
      setIsLoading(true);
      try {
        const response = await API.paymentAPI.processCard(data);
        toast({
          title: "Success",
          description: "Payment processed successfully",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Payment failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  return {
    isLoading,
    createCheckout,
    processCard,
  };
}

/**
 * Affiliate hook
 * Usage: const { profile, referrals, earnings } = useAffiliate()
 */
export function useAffiliate() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await API.affiliateAPI.getProfile();
      setProfile(response);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load profile";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const loadReferrals = useCallback(async () => {
    try {
      const response = await API.affiliateAPI.getReferrals();
      setReferrals(response.referrals || []);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load referrals";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  }, [toast]);

  const loadEarnings = useCallback(async () => {
    try {
      const response = await API.affiliateAPI.getEarnings();
      setEarnings(response);
      return response;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load earnings";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    }
  }, [toast]);

  const requestWithdrawal = useCallback(
    async (amount: number) => {
      try {
        const response = await API.affiliateAPI.requestWithdrawal({
          amount,
        });
        toast({
          title: "Success",
          description: "Withdrawal request submitted",
        });
        return response;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Withdrawal failed";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
        throw error;
      }
    },
    [toast],
  );

  useEffect(() => {
    loadProfile();
    loadReferrals();
    loadEarnings();
  }, [loadProfile, loadReferrals, loadEarnings]);

  return {
    profile,
    referrals,
    earnings,
    isLoading,
    requestWithdrawal,
  };
}
