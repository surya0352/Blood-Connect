import React, { useState, useEffect } from 'react';
import { Header, Footer } from '../components/layout';
import { Button, Card, Badge, Avatar, Tabs, TabList, TabTrigger, TabContent } from '../components/ui';
import { RequestCard, StatsCard, StatsGrid, BloodTypeBadge } from '../components/features';
import { BloodRequest, RequestStatus, DonorProfile } from '../types';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import {
  Heart,
  Droplet,
  User,
  Clock,
  Calendar,
  Settings,
  LogOut,
  Heart as HeartIcon,
  CheckCircle,
  XCircle,
  Loader2,
  AlertTriangle,
  Plus,
  Bell,
  History,
  Star,
  Shield,
  X
} from 'lucide-react';

const STATUS_TABS = [
  { value: 'all', label: 'All', icon: Heart },
  { value: 'pending', label: 'Pending', icon: Clock },
  { value: 'matched', label: 'Matched', icon: CheckCircle },
  { value: 'in-progress', label: 'In Progress', icon: Loader2 },
  { value: 'completed', label: 'Completed', icon: HeartIcon },
  { value: 'cancelled', label: 'Cancelled', icon: XCircle },
] as const;

const UserIcon = () => <User className="w-4 h-4" />;
const BellIcon = () => <Bell className="w-4 h-4" />;
const SettingsIcon = () => <Settings className="w-4 h-4" />;
const HistoryIcon = () => <History className="w-4 h-4" />;
const CalendarIcon = () => <Calendar className="w-4 h-4" />;
const StarIcon = () => <Star className="w-4 h-4" />;
const LogOutIcon = () => <LogOut className="w-4 h-4" />;

export function Dashboard() {
  const { user, fetchRequests, fetchNotifications, unreadNotificationsCount, logout } = useApp();
  const { toast } = useToast();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchRequests();
      await fetchNotifications();
      setIsLoading(false);
    };
    loadData();
  }, [fetchRequests, fetchNotifications]);

  const filteredRequests = activeTab === 'all'
    ? requests
    : requests.filter(r => r.status === activeTab);

  const stats = [
    {
      title: 'Total Requests',
      value: requests.length,
      change: 3,
      icon: <Droplet className="w-6 h-6" />,
      iconColor: 'text-primary-600',
      bgColor: 'bg-primary-50',
      trend: 'up' as const,
    },
    {
      title: 'Active Requests',
      value: requests.filter(r => r.status === 'pending' || r.status === 'matched' || r.status === 'in-progress').length,
      change: -1,
      icon: <Clock className="w-6 h-6" />,
      iconColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: 'down' as const,
    },
    {
      title: 'Completed',
      value: requests.filter(r => r.status === 'completed').length,
      change: 5,
      icon: <CheckCircle className="w-6 h-6" />,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: 'up' as const,
    },
    {
      title: 'Donors Matched',
      value: requests.reduce((sum, r) => sum + (r.matchedDonors?.length || 0), 0),
      change: 2,
      icon: <Heart className="w-6 h-6" />,
      iconColor: 'text-red-600',
      bgColor: 'bg-red-50',
      trend: 'up' as const,
    },
  ];

  const handleAcceptMatch = async (request: BloodRequest) => {
    if (!user) return;
    try {
      const result = await api.respondToMatch(request.id, user.id, true);
      if (result.success) {
        setRequests(prev => prev.map(r => r.id === request.id ? result.data! : r));
        toast({ type: 'success', title: 'Match Accepted', message: 'Donor has been notified.' });
      }
    } catch (error) {
      toast({ type: 'error', title: 'Error', message: 'Failed to accept match.' });
    }
  };

  const handleDeclineMatch = async (request: BloodRequest) => {
    if (!user) return;
    try {
      const result = await api.respondToMatch(request.id, user.id, false);
      if (result.success) {
        setRequests(prev => prev.map(r => r.id === request.id ? result.data! : r));
        toast({ type: 'success', title: 'Match Declined', message: 'Other donors will be notified.' });
      }
    } catch (error) {
      toast({ type: 'error', title: 'Error', message: 'Failed to decline match.' });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <Heart className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to access your dashboard.</p>
          <Button onClick={() => { window.location.href = '/login'; }} leftIcon={<UserIcon />}>
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="mt-1 text-gray-600">Manage your blood requests and track donations</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" leftIcon={<BellIcon />} onClick={() => {}}>
                Notifications {unreadNotificationsCount > 0 && <Badge variant="danger" className="ml-1">{unreadNotificationsCount}</Badge>}
              </Button>
              <Button variant="outline" leftIcon={<SettingsIcon />} onClick={() => setShowProfile(true)}>
                Settings
              </Button>
            </div>
          </div>

          <StatsGrid>
            {stats.map((stat, index) => (
              <StatsCard key={index} {...stat} />
            ))}
          </StatsGrid>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
            <TabList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1">
              {STATUS_TABS.map((tab) => (
                <TabTrigger key={tab.value} value={tab.value} className="flex items-center justify-center gap-2 px-3 py-2">
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </TabTrigger>
              ))}
            </TabList>

            <TabContent value="all" className="mt-6">
              <RequestsList
                requests={filteredRequests}
                isLoading={isLoading}
                onAccept={handleAcceptMatch}
                onDecline={handleDeclineMatch}
                currentUserId={user.id}
              />
            </TabContent>
            {STATUS_TABS.slice(1).map((tab) => (
              <TabContent key={tab.value} value={tab.value} className="mt-6">
                <RequestsList
                  requests={filteredRequests}
                  isLoading={isLoading}
                  onAccept={handleAcceptMatch}
                  onDecline={handleDeclineMatch}
                  currentUserId={user.id}
                />
              </TabContent>
            ))}
          </Tabs>
        </div>
      </main>
      <Footer />
      {showProfile && (
        <ProfileModal user={user} onClose={() => setShowProfile(false)} onLogout={logout} />
      )}
    </div>
  );
}

function RequestsList({
  requests,
  isLoading,
  onAccept,
  onDecline,
  currentUserId,
}: {
  requests: BloodRequest[];
  isLoading: boolean;
  onAccept: (request: BloodRequest) => void;
  onDecline: (request: BloodRequest) => void;
  currentUserId: string;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="grid grid-cols-4 gap-4">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="h-12 bg-gray-200 rounded" />
                  ))}
                </div>
              </div>
              <div className="w-32 h-10 bg-gray-200 rounded" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <Card className="p-12 text-center">
        <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No requests found</h3>
        <p className="text-gray-600">You don't have any requests with this status yet.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          currentUserId={currentUserId}
          variant="dashboard"
          onAccept={onAccept}
          onDecline={onDecline}
        />
      ))}
    </div>
  );
}

function ProfileModal({ user, onClose, onLogout }: { user: DonorProfile; onClose: () => void; onLogout: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full animate-in animate-slide-up">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Profile Settings</h2>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
              <p className="text-gray-500">{user.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <BloodTypeBadge bloodType={user.bloodType} size="sm" />
                {user.isVerified && <Badge variant="success" dot><Shield className="w-3 h-3" /> Verified</Badge>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">{user.totalDonations}</p>
              <p className="text-sm text-gray-500">Total Donations</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">{user.averageRating.toFixed(1)}</p>
              <p className="text-sm text-gray-500">Average Rating</p>
            </div>
          </div>

          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" leftIcon={<UserIcon />}>Edit Profile</Button>
            <Button variant="outline" className="w-full justify-start" leftIcon={<HistoryIcon />}>Donation History</Button>
            <Button variant="outline" className="w-full justify-start" leftIcon={<CalendarIcon />}>Availability Schedule</Button>
            <Button variant="outline" className="w-full justify-start" leftIcon={<StarIcon />}>Reviews & Ratings</Button>
            <Button variant="danger" className="w-full justify-start" leftIcon={<LogOutIcon />} onClick={() => { onLogout(); onClose(); }}>Logout</Button>
          </div>
        </div>
      </div>
    </div>
  );
}