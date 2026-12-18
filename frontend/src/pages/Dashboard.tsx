import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Card, Badge, Tabs, TabList, TabTrigger, TabContent } from '../components/ui';
import { RequestCard, StatsCard, StatsGrid, BloodTypeBadge } from '../components/features';
import { BloodRequest, DonorProfile } from '../types';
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
  Bell,
  History,
  Star,
  Shield,
  X,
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
  const navigate = useNavigate();
  const {
    user,
    requests,
    fetchRequests,
    fetchNotifications,
    unreadNotificationsCount,
    updateProfile,
    deactivateProfile,
    logout,
  } = useApp();
  const { toast } = useToast();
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

  const filteredRequests = activeTab === 'all' ? requests : requests.filter((r) => r.status === activeTab);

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
      value: requests.filter((r) => r.status === 'pending' || r.status === 'matched' || r.status === 'in-progress').length,
      change: -1,
      icon: <Clock className="w-6 h-6" />,
      iconColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: 'down' as const,
    },
    {
      title: 'Completed',
      value: requests.filter((r) => r.status === 'completed').length,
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
      const result = await api.respondToRequest(request.id, { response: 'interested', shareContact: true });
      if (result.success) {
        await fetchRequests();
        toast({ type: 'success', title: 'Response Sent', message: 'Requester has been notified.' });
      }
    } catch {
      toast({ type: 'error', title: 'Error', message: 'Failed to accept match.' });
    }
  };

  const handleDeclineMatch = async (request: BloodRequest) => {
    if (!user) return;
    try {
      const result = await api.respondToRequest(request.id, { response: 'declined', shareContact: false });
      if (result.success) {
        await fetchRequests();
        toast({ type: 'success', title: 'Response Sent', message: 'Other donors will be notified.' });
      }
    } catch {
      toast({ type: 'error', title: 'Error', message: 'Failed to decline match.' });
    }
  };

  const handleToggleAvailability = async () => {
    if (!user) return;
    const next = !user.isAvailable;
    const ok = await updateProfile({ isAvailable: next });
    if (ok) {
      toast({
        type: 'success',
        title: next ? 'Marked Available' : 'Marked Unavailable',
        message: next ? 'You will receive matching blood request alerts.' : 'You are paused from new donor matches.',
      });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <Heart className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Sign In</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to access your dashboard.</p>
          <Button onClick={() => navigate('/login')} leftIcon={<UserIcon />}>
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
            <div className="flex flex-wrap items-center gap-3">
              {user.role === 'donor' && (
                <Button
                  variant={user.isAvailable ? 'primary' : 'outline'}
                  onClick={handleToggleAvailability}
                >
                  {user.isAvailable ? 'Available to Donate' : 'Unavailable'}
                </Button>
              )}
              {user.role === 'admin' && (
                <Link to="/admin">
                  <Button variant="primary" leftIcon={<Shield className="w-4 h-4" />}>
                    Admin Panel
                  </Button>
                </Link>
              )}
              <Button variant="outline" leftIcon={<BellIcon />} onClick={() => fetchNotifications()}>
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
                onViewDetails={(r) => navigate(`/request-status/${r.id}`)}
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
                  onViewDetails={(r) => navigate(`/request-status/${r.id}`)}
                  currentUserId={user.id}
                />
              </TabContent>
            ))}
          </Tabs>
        </div>
      </main>
      <Footer />
      {showProfile && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onLogout={logout}
          onToggleAvailability={handleToggleAvailability}
          onDeactivate={async () => {
            const ok = await deactivateProfile();
            if (ok) {
              toast({ type: 'info', title: 'Profile Deactivated', message: 'Your profile has been deactivated.' });
              setShowProfile(false);
              navigate('/');
            }
          }}
        />
      )}
    </div>
  );
}

function RequestsList({
  requests,
  isLoading,
  onAccept,
  onDecline,
  onViewDetails,
  currentUserId,
}: {
  requests: BloodRequest[];
  isLoading: boolean;
  onAccept: (request: BloodRequest) => void;
  onDecline: (request: BloodRequest) => void;
  onViewDetails: (request: BloodRequest) => void;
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
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}

function ProfileModal({
  user,
  onClose,
  onLogout,
  onToggleAvailability,
  onDeactivate,
}: {
  user: DonorProfile;
  onClose: () => void;
  onLogout: () => void;
  onToggleAvailability: () => void;
  onDeactivate: () => void;
}) {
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
                {user.isVerified && (
                  <Badge variant="success" dot>
                    <Shield className="w-3 h-3" /> Verified
                  </Badge>
                )}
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
            {user.role === 'donor' && (
              <Button variant="outline" className="w-full justify-start" leftIcon={<CalendarIcon />} onClick={onToggleAvailability}>
                Availability: {user.isAvailable ? 'Available (Click to Pause)' : 'Unavailable (Click to Enable)'}
              </Button>
            )}
            <Button variant="outline" className="w-full justify-start" leftIcon={<HistoryIcon />} onClick={onClose}>
              Donation History ({user.donationHistory?.length ?? 0})
            </Button>
            <Button variant="outline" className="w-full justify-start" leftIcon={<StarIcon />} onClick={onClose}>
              Reviews & Ratings ({user.ratings?.length ?? 0})
            </Button>
            <Button variant="outline" className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50" leftIcon={<UserIcon />} onClick={onDeactivate}>
              Deactivate Profile
            </Button>
            <Button
              variant="danger"
              className="w-full justify-start"
              leftIcon={<LogOutIcon />}
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
