import { Link } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Card, Badge, Button } from '../components/ui';
import { CheckCircle, XCircle, AlertTriangle, Heart } from 'lucide-react';

const generalCriteria = [
  { label: 'Age', value: '18 to 65 years old' },
  { label: 'Body Weight', value: 'At least 45–50 kg (as per blood bank screening)' },
  { label: 'Hemoglobin', value: 'Minimum 12.5 g/dL' },
  { label: 'Donation Interval', value: 'At least 90 days (3 months) since last whole-blood donation' },
  { label: 'General Health', value: 'Feeling well, normal temperature, pulse, and blood pressure on the day of donation' },
];

const temporaryDeferrals = [
  'Recent fever, cold, cough, or active infection',
  'Major surgery, dental extraction, or blood transfusion within the past 6–12 months',
  'Tattoos or body piercings within the past 6 months',
  'Pregnancy, recent childbirth, or breastfeeding',
  'Certain medications (such as antibiotics) — disclose all medicines during hospital screening',
];

export function EligibilityCriteriaPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
            <Badge variant="primary" className="mb-3">
              <Heart className="w-3.5 h-3.5 mr-1.5" />
              Support • Eligibility Criteria
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Donor Eligibility Criteria</h1>
            <p className="text-lg text-gray-600 max-w-4xl">
              General reference guidelines for voluntary whole-blood donation. Final eligibility is always confirmed by the
              blood bank medical officer before collection.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-green-700 font-semibold">
                  <CheckCircle className="w-5 h-5" />
                  <h2 className="text-xl text-gray-900">Basic Requirements</h2>
                </div>
                <div className="divide-y divide-gray-100">
                  {generalCriteria.map((item) => (
                    <div key={item.label} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                      <span className="font-medium text-gray-900">{item.label}</span>
                      <span className="text-gray-600">{item.value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-red-700 font-semibold">
                  <XCircle className="w-5 h-5" />
                  <h2 className="text-xl text-gray-900">Common Temporary Deferrals</h2>
                </div>
                <ul className="space-y-3 text-sm text-gray-600 list-disc pl-5">
                  {temporaryDeferrals.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card variant="outlined" className="p-6 border-yellow-200 bg-yellow-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-yellow-700 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-900">
                  BloodConnect does not medically certify donor eligibility. Always undergo on-site health screening at the
                  hospital or licensed blood bank.
                </p>
              </div>
              <Link to="/register?role=donor" className="flex-shrink-0">
                <Button variant="primary" size="sm">Register as Donor</Button>
              </Link>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
