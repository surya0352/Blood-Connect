import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Card, Badge, Button } from '../components/ui';
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';

const faqs = [
  {
    q: 'Does BloodConnect store or supply blood directly?',
    a: 'No. BloodConnect is a coordination platform that helps requesters discover nearby registered voluntary donors and track responses. Blood collection, testing, and transfusion happen only at licensed hospitals and blood banks.',
  },
  {
    q: 'How does donor matching work?',
    a: 'When a request is created, the backend filters active donors matching the requested blood group, keeps those marked as available, and sorts them by approximate distance from nearest to farthest.',
  },
  {
    q: 'Is my phone number or exact home address visible publicly?',
    a: 'No. Public listings and the OpenStreetMap view show only approximate areas. Your phone number is shared with a requester only when you respond as Interested and explicitly check the contact-sharing consent option.',
  },
  {
    q: 'How do donors receive notifications?',
    a: 'Matching available donors receive real-time in-app notifications via Socket.IO and can review requests from the notification bell or Dashboard.',
  },
  {
    q: 'Can I pause notifications or deactivate my donor profile?',
    a: 'Yes. From the Dashboard, donors can toggle their Availability status anytime or deactivate their profile under Profile Settings.',
  },
  {
    q: 'How are fake or duplicate requests handled?',
    a: 'Any signed-in user can flag a request or account using the Report button on the request tracking page. Administrators review reports and can remove suspicious entries.',
  },
];

export function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
            <Badge variant="primary" className="mb-3">
              <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
              Support • FAQs
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Frequently Asked Questions</h1>
            <p className="text-lg text-gray-600 max-w-4xl">
              Answers to common questions about donor matching, privacy controls, notifications, and safety.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="w-full px-4 sm:px-6 lg:px-10 space-y-4">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <Card key={item.q} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-gray-900">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-gray-600 border-t border-gray-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </Card>
              );
            })}

            <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900">Still have questions?</h2>
                <p className="text-sm text-gray-600">Reach out to our team or browse the Help Center.</p>
              </div>
              <div className="flex gap-3">
                <Link to="/help">
                  <Button variant="outline" size="sm">Help Center</Button>
                </Link>
                <Link to="/contact">
                  <Button variant="primary" size="sm">Contact Us</Button>
                </Link>
              </div>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
