import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { DonorProfile, BloodRequest, Notification, Location, BloodType, UserRole } from '../types';
import { api } from '../services/api';
import { mockCurrentUser } from '../services/mockData';

interface AppContextType {
  user: DonorProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: { name: string; email: string; phone: string; password: string; bloodType: BloodType; role: UserRole; location: Location }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<DonorProfile>) => Promise<void>;
  requests: BloodRequest[];
  fetchRequests: () => Promise<void>;
  createRequest: (request: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>) => Promise<BloodRequest | null>;
  notifications: Notification[];
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  unreadNotificationsCount: number;
  userLocation: Location | null;
  setUserLocation: (location: Location) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DonorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userLocation, setUserLocation] = useState<Location | null>(null);

  const isAuthenticated = !!user;

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      // In a real app, check for stored token
      // For demo, we'll auto-login with mock user after a delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setUser(mockCurrentUser);
      setUserLocation(mockCurrentUser.location);
      setIsLoading(false);
    };
    initAuth();
  }, []);

  // Subscribe to user changes
  useEffect(() => {
    const unsubscribe = api.subscribe(() => {
      const currentUser = api.getCurrentUser();
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    const result = await api.login(email, password);
    setIsLoading(false);
    if (result.success && result.data) {
      setUser(result.data.user);
      setUserLocation(result.data.user.location);
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const register = useCallback(async (data: { name: string; email: string; phone: string; password: string; bloodType: BloodType; role: UserRole; location: Location }) => {
    setIsLoading(true);
    const result = await api.register(data);
    setIsLoading(false);
    if (result.success && result.data) {
      setUser(result.data.user);
      setUserLocation(result.data.user.location);
      return { success: true };
    }
    return { success: false, error: result.error };
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    setRequests([]);
    setNotifications([]);
  }, []);

  const updateProfile = useCallback(async (data: Partial<DonorProfile>) => {
    if (!user) return;
    const result = await api.updateProfile(data);
    if (result.success && result.data) {
      setUser(result.data);
    }
  }, [user]);

  const fetchRequests = useCallback(async () => {
    const result = await api.getBloodRequests();
    if (result.success && result.data) {
      setRequests(result.data);
    }
  }, []);

  const createRequest = useCallback(async (requestData: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>) => {
    const result = await api.createBloodRequest(requestData);
    if (result.success && result.data) {
      setRequests(prev => [result.data!, ...prev]);
      return result.data;
    }
    return null;
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const result = await api.getNotifications(user.id);
    if (result.success && result.data) {
      setNotifications(result.data);
    }
  }, [user]);

  const markNotificationRead = useCallback(async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  }, []);

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  return (
    <AppContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      login,
      register,
      logout,
      updateProfile,
      requests,
      fetchRequests,
      createRequest,
      notifications,
      fetchNotifications,
      markNotificationRead,
      unreadNotificationsCount,
      userLocation,
      setUserLocation,
    }}>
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