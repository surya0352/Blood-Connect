import { Header, Footer } from '../components/layout';
import { Card, Badge } from '../components/ui';
import { Shield, AlertTriangle, Lock, Hospital, CheckCircle } from 'lucide-react';

const safetyPractices = [
  {
    icon: Hospital,
    title: 'Donate Only at Licensed Facilities',
    points: [
      'Always complete blood screening, cross-matching, and collection at an authorized hospital or licensed blood bank.',
      'Ensure sterile, single-use needles and collection bags are used for every donation.',
      'Never rely on platform blood-group labels alone for transfusion compatibility.',
    ],
  },
  {
    icon: Lock,
    title: 'Personal Privacy & Consent',
    points: [
      'Never post private home addresses or personal financial details in request notes.',
      'Donor phone numbers remain hidden until a donor explicitly opts to share contact details while responding.',
      'Map views display approximate city/area circles rather than exact street locations.',
    ],
  },
  {
    icon: CheckCircle,
    title: 'Before & After Donation Care',
    points: [
      'Eat a balanced meal, hydrate well, and get adequate rest before donating.',
      'Carry a valid government photo ID when visiting the hospital or blood bank.',
      'Rest for 10–15 minutes after donation, drink fluids, and avoid heavy lifting for the rest of the day.',
    ],
  },
];

export function SafetyGuidelinesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
            <Badge variant="primary" className="mb-3">
              <Shield className="w-3.5 h-3.5 mr-1.5" />
              Support • Safety Guidelines
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Safety Guidelines</h1>
            <p className="text-lg text-gray-600 max-w-4xl">
              Essential medical, operational, and digital safety practices for donors and requesters using BloodConnect.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="w-full px-4 sm:px-6 lg:px-10 space-y-6">
            <Card variant="outlined" className="p-6 border-red-200 bg-red-50">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-semibold text-red-900">Medical Boundary Notice</h2>
                  <p className="text-sm text-red-800 mt-1">
                    BloodConnect does not collect, test, store, or distribute blood and does not verify clinical compatibility.
                    All medical screening, compatibility testing, and transfusion decisions must be made by qualified healthcare
                    professionals at licensed blood banks.
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              {safetyPractices.map((section) => (
                <Card key={section.title} className="p-6 space-y-4">
                  <div className="flex items-center gap-2.5 text-primary-600 font-semibold">
                    <section.icon className="w-5 h-5" />
                    <h2 className="text-lg text-gray-900">{section.title}</h2>
                  </div>
                  <ul className="space-y-2.5 text-sm text-gray-600 list-disc pl-5">
                    {section.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
