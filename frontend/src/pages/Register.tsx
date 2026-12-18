import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import { BLOOD_TYPES, BloodType, Location, UserRole } from '../types';

const AREAS: Location[] = [
  { lat: 28.6692, lng: 77.4538, address: 'Indirapuram', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201014', country: 'India' },
  { lat: 28.6415, lng: 77.3714, address: 'Vaishali', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201010', country: 'India' },
  { lat: 28.6757, lng: 77.4395, address: 'Raj Nagar', city: 'Ghaziabad', state: 'Uttar Pradesh', pincode: '201002', country: 'India' },
  { lat: 28.6139, lng: 77.2090, address: 'Connaught Place', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
  { lat: 28.5355, lng: 77.3910, address: 'Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', country: 'India' },
  { lat: 19.0760, lng: 72.8777, address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', country: 'India' },
  { lat: 12.9716, lng: 77.5946, address: 'Koramangala', city: 'Bangalore', state: 'Karnataka', pincode: '560034', country: 'India' },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useApp();
  const { toast } = useToast();

  const initialRole: UserRole = searchParams.get('role') === 'recipient' ? 'recipient' : 'donor';

  const [role, setRole] = useState<UserRole>(initialRole);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [bloodType, setBloodType] = useState<BloodType>('O+');
  const [areaIndex, setAreaIndex] = useState(0);
  const [isAvailable, setIsAvailable] = useState(true);
  const [locationConsent, setLocationConsent] = useState(true);
  const [preferredContactMethod, setPreferredContactMethod] = useState<'phone' | 'email' | 'in-app'>('in-app');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const result = await register({
      name: fullName,
      email,
      phone,
      password,
      role,
      bloodType,
      location: AREAS[areaIndex],
      isAvailable: role === 'donor' ? isAvailable : false,
      locationConsent,
      preferredContactMethod,
    });

    setIsSubmitting(false);

    if (result.success) {
      toast({
        type: 'success',
        title: 'Account Created',
        message: 'Welcome to BloodConnect!',
      });
      navigate('/dashboard');
    } else {
      setError(result.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="mt-2 text-gray-600">Join BloodConnect and start saving lives</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">I want to</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('donor')}
                  className={`p-4 rounded-xl border-2 transition-all font-medium ${
                    role === 'donor'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-primary-500 hover:bg-primary-50'
                  }`}
                >
                  Donate Blood
                </button>
                <button
                  type="button"
                  onClick={() => setRole('recipient')}
                  className={`p-4 rounded-xl border-2 transition-all font-medium ${
                    role === 'recipient'
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-primary-500 hover:bg-primary-50'
                  }`}
                >
                  Request Blood
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />

            <div className="grid grid-cols-2 gap-4">
              <select
                value={bloodType}
                onChange={(e) => setBloodType(e.target.value as BloodType)}
                className="px-4 py-3 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                aria-label="Blood Group"
              >
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
              <select
                value={areaIndex}
                onChange={(e) => setAreaIndex(Number(e.target.value))}
                className="px-4 py-3 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                aria-label="City and Area"
              >
                {AREAS.map((area, idx) => (
                  <option key={`${area.city}-${area.address}`} value={idx}>
                    {area.address}, {area.city}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={preferredContactMethod}
              onChange={(e) => setPreferredContactMethod(e.target.value as 'phone' | 'email' | 'in-app')}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              aria-label="Preferred contact method"
            >
              <option value="in-app">Prefer In-App Notification (Private)</option>
              <option value="phone">Prefer Phone (Shared only with consent)</option>
              <option value="email">Prefer Email</option>
            </select>

            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />

            <div className="space-y-2 text-sm text-gray-600">
              {role === 'donor' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-600"
                  />
                  <span>Mark me as currently available to donate</span>
                </label>
              )}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={locationConsent}
                  onChange={(e) => setLocationConsent(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-primary-600"
                />
                <span>Use approximate area for nearby matching (exact address stays private)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account? <Link to="/login" className="text-primary-600 hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
