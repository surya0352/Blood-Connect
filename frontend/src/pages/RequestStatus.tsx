import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Card, Badge } from '../components/ui';
import { BloodTypeBadge, ReportModal } from '../components/features';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import { BloodRequest, RequestStatus, STATUS_LABELS } from '../types';
import { MapPin, Phone, CheckCircle, XCircle, Clock, Flag, Shield } from 'lucide-react';

export function RequestStatusPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useApp();
  const { toast } = useToast();
  const [request, setRequest] = useState<BloodRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shareContact, setShareContact] = useState(true);
  const [responseNote, setResponseNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const loadRequest = useCallback(async () => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const res = await api.getBloodRequestById(id);
    if (res.success && res.data) {
      setRequest(res.data);
    }
    setIsLoading(false);
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const isOwnerOrAdmin = !!user && (user.role === 'admin' || user.id === request?.recipientId);
  const isDonor = !!user && user.role === 'donor' && user.id !== request?.recipientId;
  const myMatch = request?.matchedDonors?.find((m) => m.donorId === user?.id);

  const handleStatusChange = async (status: RequestStatus) => {
    if (!request) return;
    setIsUpdating(true);
    try {
      const res = await api.updateRequestStatus(request.id, status);
      if (res.success && res.data) {
        setRequest(res.data);
        toast({ type: 'success', title: 'Status Updated', message: `Request marked as ${STATUS_LABELS[status]}.` });
      } else {
        toast({ type: 'error', title: 'Update Failed', message: res.error || 'Could not update status.' });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDonorResponse = async (response: 'interested' | 'unavailable' | 'declined') => {
    if (!request) return;
    setIsUpdating(true);
    try {
      const res = await api.respondToRequest(request.id, {
        response,
        shareContact: response === 'interested' ? shareContact : false,
        note: responseNote,
      });
      if (res.success && res.data) {
        setRequest(res.data);
        toast({
          type: 'success',
          title: 'Response Submitted',
          message:
            response === 'interested'
              ? 'Thank you! The requester has been notified.'
              : `Your response (${response}) has been recorded.`,
        });
      } else {
        toast({ type: 'error', title: 'Failed', message: res.error || 'Please sign in as a donor to respond.' });
      }
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 bg-primary-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {request ? 'Blood Request Tracking' : 'Request Submitted!'}
            </h1>
            <p className="text-gray-600 mb-6">
              {request
                ? 'Track matching donors, responses, and current status below.'
                : 'Your blood request has been posted. Compatible donors in your area have been notified.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/dashboard"
                className="inline-block bg-primary-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-700 transition-colors"
              >
                View Dashboard
              </Link>
              <Link
                to="/find-donors"
                className="inline-block border-2 border-primary-600 text-primary-600 px-6 py-3 rounded-xl font-medium hover:bg-primary-50 transition-colors"
              >
                Find Donors Now
              </Link>
            </div>
          </div>

          {!isLoading && request && (
            <Card className="p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <BloodTypeBadge bloodType={request.bloodType} size="lg" />
                    <Badge variant={request.status === 'completed' ? 'success' : request.status === 'cancelled' ? 'gray' : 'primary'}>
                      {STATUS_LABELS[request.status] || request.status}
                    </Badge>
                    <Badge variant={request.urgency === 'critical' ? 'danger' : request.urgency === 'urgent' ? 'warning' : 'info'}>
                      {request.urgency.toUpperCase()}
                    </Badge>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {request.unitsNeeded} Unit{request.unitsNeeded > 1 ? 's' : ''} Needed
                    {request.hospitalName ? ` at ${request.hospitalName}` : ''}
                  </h2>
                  <p className="text-sm text-gray-600 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    {request.hospitalAddress || `${request.location.address}, ${request.location.city}`}
                  </p>
                </div>

                {user && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowReport(true)}
                    leftIcon={<Flag className="w-4 h-4 text-red-500" />}
                  >
                    Report
                  </Button>
                )}
              </div>

              {request.notes && (
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-900">
                  <strong>Notes:</strong> {request.notes}
                </div>
              )}

              {/* Donor Response Section */}
              {isDonor && request.status !== 'completed' && request.status !== 'cancelled' && (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Your Donor Response</h3>
                    {myMatch && (
                      <Badge variant={myMatch.status === 'accepted' ? 'success' : 'warning'}>
                        Current: {myMatch.status === 'accepted' ? 'Interested' : myMatch.status}
                      </Badge>
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareContact}
                      onChange={(e) => setShareContact(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary-600"
                    />
                    <Shield className="w-4 h-4 text-green-600" />
                    <span>Consent to share my phone number with the requester if I mark Interested</span>
                  </label>
                  <input
                    type="text"
                    value={responseNote}
                    onChange={(e) => setResponseNote(e.target.value)}
                    placeholder="Optional message (e.g., ETA or preferred contact time)"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-gray-300 bg-white"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isUpdating}
                      onClick={() => handleDonorResponse('interested')}
                      leftIcon={<CheckCircle className="w-4 h-4" />}
                    >
                      Interested
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isUpdating}
                      onClick={() => handleDonorResponse('unavailable')}
                      leftIcon={<Clock className="w-4 h-4" />}
                    >
                      Unavailable
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isUpdating}
                      onClick={() => handleDonorResponse('declined')}
                      leftIcon={<XCircle className="w-4 h-4" />}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              )}

              {/* Requester Status Lifecycle Controls */}
              {isOwnerOrAdmin && (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
                  <h3 className="font-semibold text-gray-900">Update Request Status</h3>
                  <div className="flex flex-wrap gap-2">
                    {(['pending', 'in-progress', 'completed', 'cancelled'] as RequestStatus[]).map((st) => (
                      <Button
                        key={st}
                        variant={request.status === st ? 'primary' : 'outline'}
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => handleStatusChange(st)}
                      >
                        {st === 'completed' ? 'Fulfilled' : st === 'cancelled' ? 'Closed' : STATUS_LABELS[st]}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Donors List */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">
                  Matched Donors & Responses ({request.matchedDonors?.length || 0})
                </h3>
                {!request.matchedDonors || request.matchedDonors.length === 0 ? (
                  <p className="text-sm text-gray-500">No donors matched yet. Nearby eligible donors will appear here.</p>
                ) : (
                  <div className="space-y-3">
                    {request.matchedDonors.map((match) => (
                      <div key={match.donorId} className="p-4 rounded-xl border border-gray-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-gray-900">{match.donorName}</p>
                          <p className="text-sm text-gray-500">
                            {match.distance} km away • Est. {match.estimatedTime}
                          </p>
                          {match.note && <p className="text-xs text-gray-600 mt-1">Note: {match.note}</p>}
                        </div>
                        <div className="flex items-center gap-3">
                          {match.status === 'accepted' && match.contactShared && match.donorPhone !== 'Shared on donor consent' ? (
                            <a
                              href={`tel:${match.donorPhone}`}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:underline"
                            >
                              <Phone className="w-4 h-4" />
                              {match.donorPhone}
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400">{match.donorPhone}</span>
                          )}
                          <Badge
                            variant={
                              match.status === 'accepted'
                                ? 'success'
                                : match.status === 'declined' || match.status === 'unavailable'
                                ? 'danger'
                                : 'warning'
                            }
                          >
                            {match.status === 'accepted' ? 'Interested' : match.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </main>
      <Footer />
      {request && (
        <ReportModal
          isOpen={showReport}
          onClose={() => setShowReport(false)}
          targetType="request"
          targetId={request.id}
          targetLabel={`${request.bloodType} request at ${request.hospitalName || request.location.city}`}
        />
      )}
    </div>
  );
}
