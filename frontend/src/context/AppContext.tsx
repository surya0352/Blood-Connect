import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { DonorProfile, BloodRequest, Notification, Location, BloodType, UserRole } from '../types';
import { api, getStoredToken } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';
import { useToast } from '../components/ui/Toast';

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  bloodType: BloodType;
  role: UserRole;
  location: Location;
  isAvailable?: boolean;
  locationConsent?: boolean;
  contactConsent?: boolean;
  preferredContactMethod?: 'phone' | 'email' | 'in-app';
}

interface AppContextType {
  user: DonorProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: DonorProfile }>;
  register: (data: RegisterPayload) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<DonorProfile>) => Promise<boolean>;
  deactivateProfile: () => Promise<boolean>;
  requests: BloodRequest[];
  fetchRequests: () => Promise<void>;
  createRequest: (
    request: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>
  ) => Promise<BloodRequest | null>;
  notifications: Notification[];
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  unreadNotificationsCount: number;
  userLocation: Location | null;
  setUserLocation: (location: Location) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<DonorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userLocation, setUserLocation] = useState<Location | null>(null);

  const isAuthenticated = !!user;

  const setupRealtime = useCallback(
    (token: string | null) => {
      if (!token) {
        disconnectSocket();
        return;
      }
      const sock = connectSocket(token);

      sock.on('notification:new', (notif: Notification) => {
        setNotifications((prev) => [notif, ...prev.filter((n) => n.id !== notif.id)]);
        toast({
          type: 'info',
          title: notif.title,
          message: notif.message,
          duration: 6000,
        });
      });

      sock.on('request:matched', (req: BloodRequest) => {
        setRequests((prev) => [req, ...prev.filter((r) => r.id !== req.id)]);
      });

      sock.on('request:updated', (req: BloodRequest) => {
        setRequests((prev) => prev.map((r) => (r.id === req.id ? req : r)));
      });
    },
    [toast]
  );

  // Initialize auth state from stored JWT token
  useEffect(() => {
    const initAuth = async () => {
      const token = getStoredToken();
      if (token) {
        const res = await api.fetchMe();
        if (res.success && res.data) {
          setUser(res.data);
          setUserLocation(res.data.location);
          setupRealtime(token);
          const notifRes = await api.getNotifications(res.data.id);
          if (notifRes.success && notifRes.data) {
            setNotifications(notifRes.data);
          }
        } else {
          await api.logout();
        }
      }
      setIsLoading(false);
    };
    initAuth();

    return () => {
      disconnectSocket();
    };
  }, [setupRealtime]);

  // Subscribe to user changes
  useEffect(() => {
    const unsubscribe = api.subscribe(() => {
      const currentUser = api.getCurrentUser();
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const result = await api.getNotifications(user.id);
    if (result.success && result.data) {
      setNotifications(result.data);
    }
  }, [user]);

  const login = useCallback(
    async (email: string, password: string) => {
      setIsLoading(true);
      const result = await api.login(email, password);
      setIsLoading(false);
      if (result.success && result.data) {
        setUser(result.data.user);
        setUserLocation(result.data.user.location);
        setupRealtime(result.data.token);
        const notifRes = await api.getNotifications(result.data.user.id);
        if (notifRes.success && notifRes.data) {
          setNotifications(notifRes.data);
        }
        return { success: true, user: result.data.user };
      }
      return { success: false, error: result.error };
    },
    [setupRealtime]
  );

  const register = useCallback(
    async (data: RegisterPayload) => {
      setIsLoading(true);
      const result = await api.register(data);
      setIsLoading(false);
      if (result.success && result.data) {
        setUser(result.data.user);
        setUserLocation(result.data.user.location);
        setupRealtime(result.data.token);
        return { success: true };
      }
      return { success: false, error: result.error };
    },
    [setupRealtime]
  );

  const logout = useCallback(async () => {
    await api.logout();
    disconnectSocket();
    setUser(null);
    setRequests([]);
    setNotifications([]);
  }, []);

  const updateProfile = useCallback(
    async (data: Partial<DonorProfile>) => {
      if (!user) return false;
      const result = await api.updateProfile(data);
      if (result.success && result.data) {
        setUser(result.data);
        return true;
      }
      return false;
    },
    [user]
  );

  const deactivateProfile = useCallback(async () => {
    if (!user) return false;
    const result = await api.deactivateProfile();
    if (result.success) {
      disconnectSocket();
      setUser(null);
      setRequests([]);
      setNotifications([]);
      return true;
    }
    return false;
  }, [user]);

  const fetchRequests = useCallback(async () => {
    const result = await api.getBloodRequests();
    if (result.success && result.data) {
      setRequests(result.data);
    }
  }, []);

  const createRequest = useCallback(
    async (requestData: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>) => {
      const result = await api.createBloodRequest(requestData);
      if (result.success && result.data) {
        setRequests((prev) => [result.data!, ...prev]);
        return result.data;
      }
      return null;
    },
    []
  );

  const markNotificationRead = useCallback(async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    if (!user) return;
    await api.markAllNotificationsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, [user]);

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        deactivateProfile,
        requests,
        fetchRequests,
        createRequest,
        notifications,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        unreadNotificationsCount,
        userLocation,
        setUserLocation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
