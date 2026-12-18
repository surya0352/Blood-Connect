import { Header, Footer } from '../components/layout';
import { Card, Badge } from '../components/ui';
import { BLOOD_COMPATIBILITY, BLOOD_TYPES } from '../types';
import { Shield, AlertTriangle, Heart, Lock } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Badge variant="primary" className="mb-3">Academic Prototype • Ghaziabad & NCR</Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              About BloodConnect
            </h1>
            <p className="text-lg text-gray-600">
              BloodConnect is a location-based emergency blood donor discovery and coordination platform designed to make
              finding potential donors faster, clearer, and privacy-respecting.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Medical Disclaimer */}
            <Card variant="outlined" className="p-6 border-red-200 bg-red-50">
              <div className="flex items-start gap-4">
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-semibold text-red-900">Important Boundary & Medical Disclaimer</h2>
                  <p className="text-sm text-red-800 mt-1">
                    BloodConnect is a coordination aid only. It does not collect, test, store, or distribute blood, and it
                    does not determine medical compatibility or donor eligibility. Blood-group matching is strictly a
                    preliminary discovery filter; screening, cross-matching, collection, and transfusion must be handled by
                    qualified healthcare professionals and licensed blood banks.
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-primary-600 font-semibold">
                  <Lock className="w-5 h-5" />
                  <h2>Privacy & Consent</h2>
                </div>
                <p className="text-sm text-gray-600">
                  Phone numbers and exact home addresses are never exposed publicly. Locations on maps represent approximate
                  areas only, and contact information is shared only when a donor explicitly consents while responding to a
                  request.
                </p>
              </Card>

              <Card className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-primary-600 font-semibold">
                  <Shield className="w-5 h-5" />
                  <h2>Moderation & Safety</h2>
                </div>
                <p className="text-sm text-gray-600">
                  Donors can toggle availability or deactivate their profile anytime. Users can report duplicate, fake, or
                  abusive requests for administrator review.
                </p>
              </Card>
            </div>

            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900">Preliminary Blood-Group Filter Reference</h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {BLOOD_TYPES.map((bt) => (
                  <div key={bt} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <p className="font-bold text-primary-600">{bt} Recipient</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Compatible labels: {BLOOD_COMPATIBILITY[bt].join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
