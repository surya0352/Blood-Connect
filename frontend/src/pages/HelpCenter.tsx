import { Link } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Card, Badge, Button } from '../components/ui';
import { HelpCircle, UserPlus, Search, Droplet, Bell, ShieldAlert, PhoneCall } from 'lucide-react';

const guides = [
  {
    icon: UserPlus,
    title: '1. Creating an Account',
    description:
      'Register as a Donor or Requester with your blood group, preferred contact method, and approximate area. Donors can toggle availability or deactivate their profile anytime from Dashboard Settings.',
    link: '/register',
    linkLabel: 'Create Account',
  },
  {
    icon: Search,
    title: '2. Finding Compatible Donors',
    description:
      'Use Find Donors to filter by blood group, search radius, and current availability. Switch to Map View to inspect approximate donor areas on OpenStreetMap without exposing exact home addresses.',
    link: '/find-donors',
    linkLabel: 'Find Donors',
  },
  {
    icon: Droplet,
    title: '3. Posting an Emergency Blood Request',
    description:
      'Submit the required blood group, units needed, urgency level, hospital details, and contact preference. Eligible available donors nearby are matched and notified immediately.',
    link: '/request-blood',
    linkLabel: 'Request Blood',
  },
  {
    icon: Bell,
    title: '4. Responding & Tracking Status',
    description:
      'Donors receive real-time in-app notifications and can respond as Interested (with optional contact-sharing consent), Unavailable, or Declined. Requesters can update status as Pending, In Progress, Fulfilled, or Closed.',
    link: '/dashboard',
    linkLabel: 'Open Dashboard',
  },
];

export function HelpCenterPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
            <Badge variant="primary" className="mb-3">
              <HelpCircle className="w-3.5 h-3.5 mr-1.5" />
              Support • Help Center
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Help Center</h1>
            <p className="text-lg text-gray-600 max-w-4xl">
              Step-by-step guidance for donors, patients, and family members coordinating emergency blood requests on BloodConnect.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="w-full px-4 sm:px-6 lg:px-10 space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              {guides.map((item) => (
                <Card key={item.title} className="p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center">
                      <item.icon className="w-5 h-5 text-primary-600" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900">{item.title}</h2>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                  </div>
                  <div>
                    <Link to={item.link}>
                      <Button variant="outline" size="sm">{item.linkLabel}</Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-primary-600 font-semibold">
                  <ShieldAlert className="w-5 h-5" />
                  <h2>Reporting Suspicious or Duplicate Entries</h2>
                </div>
                <p className="text-sm text-gray-600">
                  If you notice a duplicate, misleading, or abusive request, open the request tracking page and click
                  <strong> Report</strong>. Administrators review all reports from the moderation dashboard.
                </p>
              </Card>

              <Card variant="outlined" className="p-6 border-red-200 bg-red-50 space-y-2">
                <div className="flex items-center gap-2 text-red-800 font-semibold">
                  <PhoneCall className="w-5 h-5" />
                  <h2>Life-Threatening Emergency?</h2>
                </div>
                <p className="text-sm text-red-700">
                  Call <strong>108</strong> (emergency ambulance) or contact the nearest licensed hospital blood bank immediately.
                  BloodConnect is a coordination aid only.
                </p>
              </Card>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
