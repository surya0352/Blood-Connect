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
  UserRole,
  RequestStatus,
} from '../types';
import {
  mockDonors,
  mockRecipients,
  mockRequests,
  mockHospitals,
  mockNotifications,
  mockCurrentUser,
  getDonorsNearLocation,
  getCompatibleDonors,
} from './mockData';

// Simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class ApiService {
  private currentUser: DonorProfile | null = null;
  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private notify() {
    this.listeners.forEach(listener => listener());
  }

  async login(email: string, password: string): Promise<ApiResponse<{ user: DonorProfile; token: string }>> {
    await delay(1000);
    // Mock authentication - in real app, validate credentials
    const user = mockDonors.find(u => u.email === email) || mockCurrentUser;
    if (user) {
      this.currentUser = user;
      this.notify();
      return {
        success: true,
        data: { user, token: 'mock-jwt-token-' + Date.now() },
        message: 'Login successful',
      };
    }
    return { success: false, error: 'Invalid credentials' };
  }

  async register(userData: Partial<User> & { password: string }): Promise<ApiResponse<{ user: DonorProfile; token: string }>> {
    await delay(1000);
    const newUser: DonorProfile = {
      id: `user-${Date.now()}`,
      name: userData.name || '',
      email: userData.email || '',
      phone: userData.phone || '',
      role: userData.role || 'donor',
      bloodType: userData.bloodType || 'O+',
      location: userData.location || mockCurrentUser.location,
      isVerified: false,
      isAvailable: true,
      createdAt: new Date().toISOString(),
      donationHistory: [],
      availabilitySchedule: [],
      preferredHospitals: [],
      totalDonations: 0,
      ratings: [],
      averageRating: 0,
    };
    this.currentUser = newUser;
    this.notify();
    return {
      success: true,
      data: { user: newUser, token: 'mock-jwt-token-' + Date.now() },
      message: 'Registration successful',
    };
  }

  async logout(): Promise<ApiResponse<void>> {
    await delay(300);
    this.currentUser = null;
    this.notify();
    return { success: true, message: 'Logged out successfully' };
  }

  getCurrentUser(): DonorProfile | null {
    return this.currentUser;
  }

  async getProfile(): Promise<ApiResponse<DonorProfile>> {
    await delay(500);
    if (this.currentUser) {
      return { success: true, data: this.currentUser };
    }
    return { success: false, error: 'Not authenticated' };
  }

  async updateProfile(data: Partial<DonorProfile>): Promise<ApiResponse<DonorProfile>> {
    await delay(800);
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, ...data };
      this.notify();
      return { success: true, data: this.currentUser };
    }
    return { success: false, error: 'Not authenticated' };
  }

  async getDonors(filters?: SearchFilters): Promise<ApiResponse<PaginatedResponse<DonorProfile>>> {
    await delay(600);
    let donors = [...mockDonors];

    if (filters?.bloodType) {
      donors = donors.filter(d => d.bloodType === filters.bloodType);
    }
    if (filters?.location && filters.radius) {
      donors = getDonorsNearLocation(filters.location, filters.radius);
    }
    if (filters?.availability) {
      donors = donors.filter(d => d.isAvailable);
    }

    return {
      success: true,
      data: {
        items: donors,
        total: donors.length,
        page: 1,
        limit: donors.length,
        totalPages: 1,
      },
    };
  }

  async getDonorById(id: string): Promise<ApiResponse<DonorProfile>> {
    await delay(400);
    const donor = mockDonors.find(d => d.id === id);
    if (donor) {
      return { success: true, data: donor };
    }
    return { success: false, error: 'Donor not found' };
  }

  async getCompatibleDonors(bloodType: BloodType, location: Location, radiusKm: number = 20): Promise<ApiResponse<DonorProfile[]>> {
    await delay(600);
    const donors = getCompatibleDonors(bloodType, location, radiusKm);
    return { success: true, data: donors };
  }

  async createBloodRequest(request: Omit<BloodRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'matchedDonors'>): Promise<ApiResponse<BloodRequest>> {
    await delay(800);
    const newRequest: BloodRequest = {
      ...request,
      id: `req-${Date.now()}`,
      status: 'pending',
      matchedDonors: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockRequests.unshift(newRequest);
    return { success: true, data: newRequest, message: 'Blood request created successfully' };
  }

  async getBloodRequests(filters?: { status?: RequestStatus; recipientId?: string }): Promise<ApiResponse<BloodRequest[]>> {
    await delay(500);
    let requests = [...mockRequests];

    if (filters?.status) {
      requests = requests.filter(r => r.status === filters.status);
    }
    if (filters?.recipientId) {
      requests = requests.filter(r => r.recipientId === filters.recipientId);
    }

    return { success: true, data: requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) };
  }

  async getBloodRequestById(id: string): Promise<ApiResponse<BloodRequest>> {
    await delay(400);
    const request = mockRequests.find(r => r.id === id);
    if (request) {
      return { success: true, data: request };
    }
    return { success: false, error: 'Request not found' };
  }

  async updateBloodRequest(id: string, updates: Partial<BloodRequest>): Promise<ApiResponse<BloodRequest>> {
    await delay(600);
    const index = mockRequests.findIndex(r => r.id === id);
    if (index !== -1) {
      mockRequests[index] = { ...mockRequests[index], ...updates, updatedAt: new Date().toISOString() };
      return { success: true, data: mockRequests[index] };
    }
    return { success: false, error: 'Request not found' };
  }

  async matchDonorToRequest(requestId: string, donorId: string): Promise<ApiResponse<BloodRequest>> {
    await delay(800);
    const requestIndex = mockRequests.findIndex(r => r.id === requestId);
    const donor = mockDonors.find(d => d.id === donorId);

    if (requestIndex !== -1 && donor) {
      const request = mockRequests[requestIndex];
      const match = {
        donorId: donor.id,
        donorName: donor.name,
        donorPhone: donor.phone,
        distance: Math.round((Math.random() * 15 + 1) * 10) / 10,
        estimatedTime: `${Math.floor(Math.random() * 45) + 15} mins`,
        status: 'pending' as const,
        matchedAt: new Date().toISOString(),
      };
      request.matchedDonors = [...(request.matchedDonors || []), match];
      request.status = 'matched';
      request.updatedAt = new Date().toISOString();
      return { success: true, data: request };
    }
    return { success: false, error: 'Request or donor not found' };
  }

  async respondToMatch(requestId: string, donorId: string, accept: boolean): Promise<ApiResponse<BloodRequest>> {
    await delay(600);
    const requestIndex = mockRequests.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) {
      const request = mockRequests[requestIndex];
      const matchIndex = request.matchedDonors?.findIndex(m => m.donorId === donorId) ?? -1;
      if (matchIndex !== -1 && request.matchedDonors) {
        request.matchedDonors[matchIndex].status = accept ? 'accepted' : 'declined';
        if (accept) {
          request.status = 'in-progress';
        }
        request.updatedAt = new Date().toISOString();
        return { success: true, data: request };
      }
    }
    return { success: false, error: 'Match not found' };
  }

  async getHospitals(location?: Location, radiusKm?: number): Promise<ApiResponse<Hospital[]>> {
    await delay(500);
    let hospitals = [...mockHospitals];

    if (location && radiusKm) {
      hospitals = hospitals.filter(h => {
        const distance = this.calculateDistance(location, h.location);
        return distance <= radiusKm;
      });
    }

    return { success: true, data: hospitals };
  }

  async getNotifications(userId: string): Promise<ApiResponse<Notification[]>> {
    await delay(400);
    const notifications = mockNotifications.filter(n => n.userId === userId);
    return { success: true, data: notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) };
  }

  async markNotificationRead(id: string): Promise<ApiResponse<void>> {
    await delay(300);
    const notif = mockNotifications.find(n => n.id === id);
    if (notif) {
      notif.isRead = true;
    }
    return { success: true };
  }

  async markAllNotificationsRead(userId: string): Promise<ApiResponse<void>> {
    await delay(300);
    mockNotifications.filter(n => n.userId === userId).forEach(n => n.isRead = true);
    return { success: true };
  }

  private calculateDistance(loc1: Location, loc2: Location): number {
    const R = 6371;
    const dLat = this.toRad(loc2.lat - loc1.lat);
    const dLng = this.toRad(loc2.lng - loc1.lng);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(loc1.lat)) * Math.cos(this.toRad(loc2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export const api = new ApiService();