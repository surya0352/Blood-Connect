import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Card, Badge, Tabs, TabList, TabTrigger, TabContent } from '../components/ui';
import { StatsCard, StatsGrid, BloodTypeBadge } from '../components/features';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import { AdminStats, BloodRequest, DonorProfile, ReportItem } from '../types';
import { Users, Droplet, CheckCircle, AlertTriangle, Shield, Trash2, UserCheck, UserX } from 'lucide-react';

export function AdminDashboard() {
  const { user } = useApp();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<DonorProfile[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    const [statsRes, usersRes, reqRes, repRes] = await Promise.all([
      api.getAdminStats(),
      api.getAdminUsers(),
      api.getAdminRequests(),
      api.getAdminReports(),
    ]);
    if (statsRes.success && statsRes.data) setStats(statsRes.data);
    if (usersRes.success && usersRes.data) setUsers(usersRes.data);
    if (reqRes.success && reqRes.data) setRequests(reqRes.data);
    if (repRes.success && repRes.data) setReports(repRes.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    } else {
      setIsLoading(false);
    }
  }, [user, loadAdminData]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="pt-24 pb-16 px-4 flex justify-center">
          <Card className="p-8 max-w-md w-full text-center space-y-4">
            <Shield className="w-14 h-14 text-primary-600 mx-auto" />
            <h1 className="text-2xl font-bold text-gray-900">Administrator Access Required</h1>
            <p className="text-gray-600 text-sm">
              Only authorized administrators can access account moderation, report reviews, and platform analytics.
            </p>
            <Link to="/login">
              <Button variant="primary">Sign In as Admin</Button>
            </Link>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const handleToggleUserActive = async (target: DonorProfile) => {
    const res = await api.updateAdminUser(target.id, { isActive: target.isActive === false });
    if (res.success && res.data) {
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.data! : u)));
      toast({ type: 'success', title: 'Account Updated', message: `${target.name} status updated.` });
      loadAdminData();
    }
  };

  const handleToggleUserVerified = async (target: DonorProfile) => {
    const res = await api.updateAdminUser(target.id, { isVerified: !target.isVerified });
    if (res.success && res.data) {
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.data! : u)));
      toast({ type: 'success', title: 'Verification Updated', message: `${target.name} verification toggled.` });
    }
  };

  const handleRemoveRequest = async (reqId: string) => {
    const res = await api.deleteAdminRequest(reqId);
    if (res.success) {
      setRequests((prev) => prev.filter((r) => r.id !== reqId));
      toast({ type: 'success', title: 'Request Removed', message: 'Entry removed by administrator.' });
      loadAdminData();
    }
  };

  const handleUpdateReport = async (reportId: string, status: ReportItem['status']) => {
    const res = await api.updateAdminReport(reportId, { status });
    if (res.success && res.data) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? res.data! : r)));
      toast({ type: 'success', title: 'Report Updated', message: `Report marked as ${status}.` });
      loadAdminData();
    }
  };

  const statCards = [
    {
      title: 'Total Donors',
      value: stats?.totalDonors ?? 0,
      icon: <Users className="w-6 h-6" />,
      iconColor: 'text-primary-600',
      bgColor: 'bg-primary-50',
    },
    {
      title: 'Pending Requests',
      value: stats?.pendingRequests ?? 0,
      icon: <Droplet className="w-6 h-6" />,
      iconColor: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Fulfilled Requests',
      value: stats?.fulfilledRequests ?? 0,
      icon: <CheckCircle className="w-6 h-6" />,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Open Reports',
      value: stats?.openReports ?? 0,
      icon: <AlertTriangle className="w-6 h-6" />,
      iconColor: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Moderation Dashboard</h1>
              <p className="mt-1 text-gray-600">
                Manage accounts, monitor request activity, and review misuse reports
              </p>
            </div>
            <Button variant="outline" onClick={loadAdminData} isLoading={isLoading}>
              Refresh Data
            </Button>
          </div>

          <StatsGrid>
            {statCards.map((s) => (
              <StatsCard key={s.title} {...s} />
            ))}
          </StatsGrid>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8">
            <TabList className="grid grid-cols-3 gap-2">
              <TabTrigger value="users">Accounts ({users.length})</TabTrigger>
              <TabTrigger value="requests">Requests ({requests.length})</TabTrigger>
              <TabTrigger value="reports">Reports ({reports.length})</TabTrigger>
            </TabList>

            <TabContent value="users" className="mt-6 space-y-3">
              {users.map((u) => (
                <Card key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{u.name}</span>
                      <BloodTypeBadge bloodType={u.bloodType} size="sm" />
                      <Badge variant="info">{u.role}</Badge>
                      <Badge variant={u.isActive !== false ? 'success' : 'danger'}>
                        {u.isActive !== false ? 'Active' : 'Deactivated'}
                      </Badge>
                      {u.isVerified && <Badge variant="success">Verified</Badge>}
                    </div>
                    <p className="text-sm text-gray-500">
                      {u.email} • {u.location?.city}
                    </p>
                  </div>
                  {u.role !== 'admin' && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleUserVerified(u)}
                        leftIcon={<UserCheck className="w-4 h-4" />}
                      >
                        {u.isVerified ? 'Unverify' : 'Verify'}
                      </Button>
                      <Button
                        variant={u.isActive !== false ? 'danger' : 'primary'}
                        size="sm"
                        onClick={() => handleToggleUserActive(u)}
                        leftIcon={<UserX className="w-4 h-4" />}
                      >
                        {u.isActive !== false ? 'Deactivate' : 'Reactivate'}
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </TabContent>

            <TabContent value="requests" className="mt-6 space-y-3">
              {requests.map((r) => (
                <Card key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <BloodTypeBadge bloodType={r.bloodType} size="sm" />
                      <span className="font-semibold text-gray-900">
                        {r.unitsNeeded} unit(s) • {r.hospitalName || r.location.city}
                      </span>
                      <Badge variant={r.status === 'completed' ? 'success' : 'warning'}>{r.status}</Badge>
                      {r.isFlagged && <Badge variant="danger">Flagged: {r.flagReason}</Badge>}
                    </div>
                    <p className="text-sm text-gray-500">
                      Requester: {r.recipientName} • {r.location.city}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/request-status/${r.id}`}>
                      <Button variant="outline" size="sm">Inspect</Button>
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleRemoveRequest(r.id)}
                      leftIcon={<Trash2 className="w-4 h-4" />}
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </TabContent>

            <TabContent value="reports" className="mt-6 space-y-3">
              {reports.length === 0 ? (
                <Card className="p-8 text-center text-gray-500">No reports filed yet.</Card>
              ) : (
                reports.map((rep) => (
                  <Card key={rep.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={rep.status === 'open' ? 'danger' : 'success'}>{rep.status}</Badge>
                        <span className="font-semibold text-gray-900">
                          {rep.targetType.toUpperCase()} ({rep.reason})
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{rep.description || 'No additional description provided.'}</p>
                      <p className="text-xs text-gray-400">
                        Reported by {rep.reporterName} • Target ID: {rep.targetId}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={() => handleUpdateReport(rep.id, 'resolved')}>
                        Resolve
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleUpdateReport(rep.id, 'dismissed')}>
                        Dismiss
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </TabContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
}
