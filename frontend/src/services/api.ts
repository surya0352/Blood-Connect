import {
  User,
  BloodRequest,
  DonorProfile,
  Hospital,
  Notification,
  Location,
  BloodType,
  SearchFilters,
  ApiResponse,
  PaginatedResponse,
  RequestStatus,
  ReportItem,
  AdminStats,
} from '../types';
import {
  mockDonors,
  mockRequests,
  mockHospitals,
  mockNotifications,
  mockCurrentUser,
  getDonorsNearLocation,
  getCompatibleDonors,
} from './mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'bloodconnect_token';

export function getStoredToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
}

export function setStoredToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

class ApiService {
  private currentUser: DonorProfile | null = null;
  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    return res.json();
  }

  async fetchMe(): Promise<ApiResponse<DonorProfile>> {
    try {
      const result = await this.request<DonorProfile>('/auth/me');
      if (result.success && result.data) {
        this.currentUser = result.data;
        this.notify();
      }
      return result;
    } catch {
      return { success: false, error: 'Failed to reach server' };
    }
  }

  async login(email: string, password: string): Promise<ApiResponse<{ user: DonorProfile; token: string }>> {
    try {
      const result = await this.request<{ user: DonorProfile; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (result.success && result.data) {
        setStoredToken(result.data.token);
        this.currentUser = result.data.user;
        this.notify();
      }
      return result;
    } catch {
      // Offline fallback for standalone demo mode
      const user = mockDonors.find((u) => u.email === email) || mockCurrentUser;
      this.currentUser = user;
      this.notify();
      return {
        success: true,
        data: { user, token: 'mock-jwt-token-' + Date.now() },
        message: 'Login successful (offline demo mode)',
      };
    }
  }

  async register(
    userData: Partial<User> & { password: string; locationConsent?: boolean; contactConsent?: boolean }
  ): Promise<ApiResponse<{ user: DonorProfile; token: string }>> {
    try {
      const result = await this.request<{ user: DonorProfile; token: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      if (result.success && result.data) {
        setStoredToken(result.data.token);
        this.currentUser = result.data.user;
        this.notify();
      }
      return result;
    } catch {
      return { success: false, error: 'Unable to reach server for registration' };
    }
  }

  async logout(): Promise<ApiResponse<void>> {
    setStoredToken(null);
    this.currentUser = null;
    this.notify();
    return { success: true, message: 'Logged out successfully' };
  }

  getCurrentUser(): DonorProfile | null {
    return this.currentUser;
  }

  async getProfile(): Promise<ApiResponse<DonorProfile>> {
    if (getStoredToken()) {
      return this.fetchMe();
    }
    if (this.currentUser) {
      return { success: true, data: this.currentUser };
    }
    return { success: false, error: 'Not authenticated' };
  }

  async updateProfile(data: Partial<DonorProfile>): Promise<ApiResponse<DonorProfile>> {
    try {
      const result = await this.request<DonorProfile>('/donors/profile', {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      if (result.success && result.data) {
        this.currentUser = result.data;
        this.notify();
      }
      return result;
    } catch {
      if (this.currentUser) {
        this.currentUser = { ...this.currentUser, ...data };
        this.notify();
        return { success: true, data: this.currentUser };
      }
      return { success: false, error: 'Not authenticated' };
    }
  }

  async deactivateProfile(): Promise<ApiResponse<void>> {
    const result = await this.request<void>('/donors/deactivate', { method: 'POST' });
    if (result.success) {
      await this.logout();
    }
    return result;
  }

  async getDonors(filters?: SearchFilters): Promise<ApiResponse<PaginatedResponse<DonorProfile>>> {
    try {
      const params = new URLSearchParams();
      if (filters?.bloodType) params.set('bloodType', filters.bloodType);
      if (filters?.location) {
        params.set('lat', filters.location.lat.toString());
        params.set('lng', filters.location.lng.toString());
      }
      if (filters?.radius) params.set('radius', filters.radius.toString());
      if (filters?.availability !== undefined) {
        params.set('availability', String(filters.availability));
      }
      return await this.request<PaginatedResponse<DonorProfile>>(`/donors?${params.toString()}`);
    } catch {
      let donors = [...mockDonors];
      if (filters?.bloodType) donors = donors.filter((d) => d.bloodType === filters.bloodType);
      if (filters?.location && filters.radius) donors = getDonorsNearLocation(filters.location, filters.radius);
      if (filters?.availability) donors = donors.filter((d) => d.isAvailable);
      return {
        success: true,
        data: { items: donors, total: donors.length, page: 1, limit: donors.length, totalPages: 1 },
      };
    }
  }

  async getDonorById(id: string): Promise<ApiResponse<DonorProfile>> {
    try {
      return await this.request<DonorProfile>(`/donors/${id}`);
    } catch {
      const donor = mockDonors.find((d) => d.id === id);
      return donor ? { success: true, data: donor } : { success: false, error: 'Donor not found' };
    }
  }

  async getCompatibleDonors(
    bloodType: BloodType,
    location: Location,
    radiusKm: number = 20
  ): Promise<ApiResponse<DonorProfile[]>> {
    try {
      const params = new URLSearchParams({
        bloodType,
        lat: location.lat.toString(),
        lng: location.lng.toString(),
        radius: radiusKm.toString(),
        availability: 'false',
      });
      return await this.request<DonorProfile[]>(`/donors/compatible?${params.toString()}`);
    } catch {
      return { success: true, data: getCompatibleDonors(bloodType, location, radiusKm) };
    }
  }

  async createBloodRequest(
    requestData: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>
  ): Promise<ApiResponse<BloodRequest>> {
    try {
      return await this.request<BloodRequest>('/requests', {
        method: 'POST',
        body: JSON.stringify(requestData),
      });
    } catch {
      const newRequest: BloodRequest = {
        ...requestData,
        id: `req-${Date.now()}`,
        status: 'pending',
        matchedDonors: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      mockRequests.unshift(newRequest);
      return { success: true, data: newRequest, message: 'Blood request created successfully' };
    }
  }

  async getBloodRequests(filters?: {
    status?: RequestStatus;
    recipientId?: string;
  }): Promise<ApiResponse<BloodRequest[]>> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.set('status', filters.status);
      if (filters?.recipientId) params.set('recipientId', filters.recipientId);
      const query = params.toString();
      return await this.request<BloodRequest[]>(`/requests${query ? `?${query}` : ''}`);
    } catch {
      let requests = [...mockRequests];
      if (filters?.status) requests = requests.filter((r) => r.status === filters.status);
      if (filters?.recipientId) requests = requests.filter((r) => r.recipientId === filters.recipientId);
      return {
        success: true,
        data: requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      };
    }
  }

  async getBloodRequestById(id: string): Promise<ApiResponse<BloodRequest>> {
    try {
      return await this.request<BloodRequest>(`/requests/${id}`);
    } catch {
      const request = mockRequests.find((r) => r.id === id);
      return request ? { success: true, data: request } : { success: false, error: 'Request not found' };
    }
  }

  async updateBloodRequest(id: string, updates: Partial<BloodRequest>): Promise<ApiResponse<BloodRequest>> {
    if (updates.status) {
      return this.updateRequestStatus(id, updates.status);
    }
    const index = mockRequests.findIndex((r) => r.id === id);
    if (index !== -1) {
      mockRequests[index] = { ...mockRequests[index], ...updates, updatedAt: new Date().toISOString() };
      return { success: true, data: mockRequests[index] };
    }
    return { success: false, error: 'Request not found' };
  }

  async updateRequestStatus(id: string, status: RequestStatus): Promise<ApiResponse<BloodRequest>> {
    return this.request<BloodRequest>(`/requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async matchDonorToRequest(requestId: string, donorId: string): Promise<ApiResponse<BloodRequest>> {
    const requestIndex = mockRequests.findIndex((r) => r.id === requestId);
    const donor = mockDonors.find((d) => d.id === donorId);
    if (requestIndex !== -1 && donor) {
      const request = mockRequests[requestIndex];
      request.matchedDonors = [
        ...(request.matchedDonors || []),
        {
          donorId: donor.id,
          donorName: donor.name,
          donorPhone: donor.phone,
          distance: 3.5,
          estimatedTime: '20 mins',
          status: 'pending',
          matchedAt: new Date().toISOString(),
        },
      ];
      request.status = 'matched';
      return { success: true, data: request };
    }
    return { success: false, error: 'Request or donor not found' };
  }

  async respondToMatch(requestId: string, _donorId: string, accept: boolean): Promise<ApiResponse<BloodRequest>> {
    return this.respondToRequest(requestId, {
      response: accept ? 'interested' : 'declined',
      shareContact: accept,
    });
  }

  async respondToRequest(
    requestId: string,
    payload: { response: 'interested' | 'unavailable' | 'declined'; shareContact: boolean; note?: string }
  ): Promise<ApiResponse<BloodRequest>> {
    try {
      return await this.request<BloodRequest>(`/requests/${requestId}/respond`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return { success: false, error: 'Failed to submit response' };
    }
  }

  async getHospitals(location?: Location, radiusKm?: number): Promise<ApiResponse<Hospital[]>> {
    try {
      const params = new URLSearchParams();
      if (location && radiusKm) {
        params.set('lat', location.lat.toString());
        params.set('lng', location.lng.toString());
        params.set('radius', radiusKm.toString());
      }
      const query = params.toString();
      return await this.request<Hospital[]>(`/hospitals${query ? `?${query}` : ''}`);
    } catch {
      let hospitals = [...mockHospitals];
      if (location && radiusKm) {
        hospitals = hospitals.filter((h) => this.calculateDistance(location, h.location) <= radiusKm);
      }
      return { success: true, data: hospitals };
    }
  }

  async getNotifications(userId: string): Promise<ApiResponse<Notification[]>> {
    try {
      return await this.request<Notification[]>('/notifications');
    } catch {
      const notifications = mockNotifications.filter((n) => n.userId === userId);
      return { success: true, data: notifications };
    }
  }

  async markNotificationRead(id: string): Promise<ApiResponse<void>> {
    try {
      return await this.request<void>(`/notifications/${id}/read`, { method: 'PATCH' });
    } catch {
      return { success: true };
    }
  }

  async markAllNotificationsRead(_userId?: string): Promise<ApiResponse<void>> {
    try {
      return await this.request<void>('/notifications/read-all', { method: 'PATCH' });
    } catch {
      return { success: true };
    }
  }

  async submitReport(payload: {
    targetType: 'request' | 'user';
    targetId: string;
    reason: ReportItem['reason'];
    description?: string;
  }): Promise<ApiResponse<ReportItem>> {
    return this.request<ReportItem>('/reports', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getAdminStats(): Promise<ApiResponse<AdminStats>> {
    return this.request<AdminStats>('/admin/stats');
  }

  async getAdminUsers(): Promise<ApiResponse<DonorProfile[]>> {
    return this.request<DonorProfile[]>('/admin/users');
  }

  async updateAdminUser(
    id: string,
    updates: { isActive?: boolean; isVerified?: boolean; isAvailable?: boolean }
  ): Promise<ApiResponse<DonorProfile>> {
    return this.request<DonorProfile>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async getAdminRequests(): Promise<ApiResponse<BloodRequest[]>> {
    return this.request<BloodRequest[]>('/admin/requests');
  }

  async deleteAdminRequest(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/admin/requests/${id}`, { method: 'DELETE' });
  }

  async getAdminReports(): Promise<ApiResponse<ReportItem[]>> {
    return this.request<ReportItem[]>('/admin/reports');
  }

  async updateAdminReport(
    id: string,
    updates: { status: ReportItem['status']; adminNote?: string }
  ): Promise<ApiResponse<ReportItem>> {
    return this.request<ReportItem>(`/admin/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  private calculateDistance(loc1: Location, loc2: Location): number {
    const R = 6371;
    const dLat = this.toRad(loc2.lat - loc1.lat);
    const dLng = this.toRad(loc2.lng - loc1.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(loc1.lat)) *
        Math.cos(this.toRad(loc2.lat)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export const api = new ApiService();
