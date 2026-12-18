import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Input, Textarea, Select, Card, Badge } from '../components/ui';
import { BloodTypeBadge } from '../components/features';
import { api } from '../services/api';
import { BloodType, Location, RequestStatus } from '../types';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/ui/Toast';
import { Heart, Droplet, MapPin, AlertTriangle, Hospital, User, Clock, AlertCircle, CheckCircle, Loader2, XCircle, Plus, Minus, Mail, ChevronLeft, ChevronRight, Phone } from 'lucide-react';

const URGENCY_OPTIONS = [
  { value: 'normal', label: 'Normal - Scheduled surgery/transfusion', icon: Clock },
  { value: 'urgent', label: 'Urgent - Needed within 24 hours', icon: AlertTriangle },
  { value: 'critical', label: 'Critical - Needed immediately', icon: AlertCircle },
];

const BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const INDIAN_CITIES: Location[] = [
  { lat: 28.6139, lng: 77.2090, address: 'Connaught Place', city: 'New Delhi', state: 'Delhi', pincode: '110001', country: 'India' },
  { lat: 19.0760, lng: 72.8777, address: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050', country: 'India' },
  { lat: 12.9716, lng: 77.5946, address: 'Koramangala', city: 'Bangalore', state: 'Karnataka', pincode: '560034', country: 'India' },
  { lat: 13.0827, lng: 80.2707, address: 'T. Nagar', city: 'Chennai', state: 'Tamil Nadu', pincode: '600017', country: 'India' },
  { lat: 22.5726, lng: 88.3639, address: 'Park Street', city: 'Kolkata', state: 'West Bengal', pincode: '700016', country: 'India' },
  { lat: 17.3850, lng: 78.4867, address: 'Banjara Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500034', country: 'India' },
  { lat: 23.0225, lng: 72.5714, address: 'Satellite', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015', country: 'India' },
  { lat: 18.5204, lng: 73.8567, address: 'Koregaon Park', city: 'Pune', state: 'Maharashtra', pincode: '411001', country: 'India' },
];

export function RequestBlood() {
  const navigate = useNavigate();
  const { user } = useApp();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    bloodType: '' as BloodType,
    unitsNeeded: 1,
    urgency: 'normal' as 'normal' | 'urgent' | 'critical',
    patientName: '',
    patientAge: '',
    patientGender: '',
    hospitalName: '',
    hospitalAddress: '',
    doctorName: '',
    doctorContact: '',
    location: INDIAN_CITIES[0],
    notes: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.bloodType) newErrors.bloodType = 'Please select a blood type';
      if (!formData.unitsNeeded || formData.unitsNeeded < 1) newErrors.unitsNeeded = 'At least 1 unit required';
      if (!formData.urgency) newErrors.urgency = 'Please select urgency level';
    } else if (step === 2) {
      if (!formData.patientName.trim()) newErrors.patientName = 'Patient name is required';
      if (!formData.patientAge) newErrors.patientAge = 'Patient age is required';
      if (!formData.patientGender) newErrors.patientGender = 'Please select gender';
      if (!formData.hospitalName.trim()) newErrors.hospitalName = 'Hospital name is required';
      if (!formData.hospitalAddress.trim()) newErrors.hospitalAddress = 'Hospital address is required';
    } else if (step === 3) {
      if (!formData.contactName.trim()) newErrors.contactName = 'Contact name is required';
      if (!formData.contactPhone.trim()) newErrors.contactPhone = 'Contact phone is required';
      if (!formData.contactEmail.trim()) newErrors.contactEmail = 'Contact email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
        newErrors.contactEmail = 'Please enter a valid email';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(3)) return;

    setIsSubmitting(true);

    try {
      const requestData = {
        recipientId: user?.id || 'anonymous',
        recipientName: formData.contactName,
        recipientPhone: formData.contactPhone,
        bloodType: formData.bloodType,
        unitsNeeded: formData.unitsNeeded,
        urgency: formData.urgency,
        location: formData.location,
        hospitalName: formData.hospitalName,
        hospitalAddress: formData.hospitalAddress,
        doctorName: formData.doctorName || undefined,
        doctorContact: formData.doctorContact || undefined,
        notes: formData.notes || undefined,
      };

      const result = await api.createBloodRequest(requestData);

      if (result.success) {
        toast({
          type: 'success',
          title: 'Blood Request Created!',
          message: 'Your request has been posted. Compatible donors will be notified immediately.',
          duration: 5000,
        });
        navigate(`/request-status/${result.data?.id}`);
      } else {
        toast({
          type: 'error',
          title: 'Failed to Create Request',
          message: result.error || 'Please try again later',
        });
      }
    } catch (error) {
      toast({
        type: 'error',
        title: 'Error',
        message: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const step1Fields = (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Blood Requirements</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type *</label>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select blood type">
              {BLOOD_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleInputChange('bloodType', type)}
                  className={`
                    px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all duration-200
                    ${formData.bloodType === type
                      ? 'border-primary-600 bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/25'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'}
                  `}
                  role="radio"
                  aria-checked={formData.bloodType === type}
                >
                  {type}
                </button>
              ))}
            </div>
            {errors.bloodType && <p className="mt-1 text-sm text-red-600">{errors.bloodType}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Units Needed *</label>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange('unitsNeeded', Math.max(1, formData.unitsNeeded - 1))}
                  leftIcon={<Minus className="w-4 h-4" />}
                  aria-label="Decrease units"
                />
                <input
                  type="number"
                  value={formData.unitsNeeded}
                  onChange={(e) => handleInputChange('unitsNeeded', parseInt(e.target.value) || 1)}
                  className="w-20 text-center text-lg font-medium border border-gray-300 rounded-xl py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  min="1"
                  max="10"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleInputChange('unitsNeeded', formData.unitsNeeded + 1)}
                  leftIcon={<Plus className="w-4 h-4" />}
                  aria-label="Increase units"
                />
              </div>
              {errors.unitsNeeded && <p className="mt-1 text-sm text-red-600">{errors.unitsNeeded}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Urgency Level *</label>
              <Select
                value={formData.urgency}
                onChange={(e) => handleInputChange('urgency', e.target.value as 'normal' | 'urgent' | 'critical')}
                options={URGENCY_OPTIONS.map(o => ({ value: o.value, label: o.label }))}
                placeholder="Select urgency"
                error={errors.urgency}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
        <Select
          label="City/Area"
          value={formData.location.city}
          onChange={(e) => {
            const city = INDIAN_CITIES.find(c => c.city === e.target.value);
            if (city) handleInputChange('location', city);
          }}
          options={INDIAN_CITIES.map(c => ({ value: c.city, label: `${c.city}, ${c.state}` }))}
          placeholder="Select your city"
        />
      </div>
    </div>
  );

  const step2Fields = (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Information</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <Input
            label="Patient Name *"
            value={formData.patientName}
            onChange={(e) => handleInputChange('patientName', e.target.value)}
            placeholder="Full name"
            error={errors.patientName}
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            label="Age *"
            type="number"
            value={formData.patientAge}
            onChange={(e) => handleInputChange('patientAge', e.target.value)}
            placeholder="Age in years"
            error={errors.patientAge}
          />
          <Select
            label="Gender *"
            value={formData.patientGender}
            onChange={(e) => handleInputChange('patientGender', e.target.value)}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' },
            ]}
            placeholder="Select gender"
            error={errors.patientGender}
          />
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hospital Details</h3>
        <div className="space-y-4">
          <Input
            label="Hospital Name *"
            value={formData.hospitalName}
            onChange={(e) => handleInputChange('hospitalName', e.target.value)}
            placeholder="e.g., AIIMS, Apollo Hospital"
            error={errors.hospitalName}
            leftIcon={<Hospital className="w-4 h-4" />}
          />
          <Textarea
            label="Hospital Address *"
            value={formData.hospitalAddress}
            onChange={(e) => handleInputChange('hospitalAddress', e.target.value)}
            placeholder="Full address including department/ward"
            error={errors.hospitalAddress}
            rows={3}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Doctor Name"
              value={formData.doctorName}
              onChange={(e) => handleInputChange('doctorName', e.target.value)}
              placeholder="Dr. Name (optional)"
              leftIcon={<User className="w-4 h-4" />}
            />
            <Input
              label="Doctor Contact"
              type="tel"
              value={formData.doctorContact}
              onChange={(e) => handleInputChange('doctorContact', e.target.value)}
              placeholder="Phone number (optional)"
              leftIcon={<Phone className="w-4 h-4" />}
            />
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
        <Textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Any special requirements, medical conditions, or additional information..."
          rows={4}
        />
      </div>
    </div>
  );

  const step3Fields = (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Contact Information</h3>
        <p className="text-gray-600 mb-6">We'll use this to contact you about donor matches and updates.</p>
        <div className="space-y-4">
          {user ? (
            <>
              <Input
                label="Your Name *"
                value={formData.contactName || user.name}
                onChange={(e) => handleInputChange('contactName', e.target.value)}
                placeholder="Your full name"
                error={errors.contactName}
                leftIcon={<User className="w-4 h-4" />}
              />
              <Input
                label="Phone Number *"
                type="tel"
                value={formData.contactPhone || user.phone}
                onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                error={errors.contactPhone}
                leftIcon={<Phone className="w-4 h-4" />}
              />
              <Input
                label="Email Address *"
                type="email"
                value={formData.contactEmail || user.email}
                onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                placeholder="your@email.com"
                error={errors.contactEmail}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </>
          ) : (
            <>
              <Input
                label="Your Name *"
                value={formData.contactName}
                onChange={(e) => handleInputChange('contactName', e.target.value)}
                placeholder="Your full name"
                error={errors.contactName}
                leftIcon={<User className="w-4 h-4" />}
              />
              <Input
                label="Phone Number *"
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                error={errors.contactPhone}
                leftIcon={<Phone className="w-4 h-4" />}
              />
              <Input
                label="Email Address *"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                placeholder="your@email.com"
                error={errors.contactEmail}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </>
          )}
        </div>
      </div>

      <div className="pt-6 border-t border-gray-100 bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-3">Request Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Blood Type</span>
            <BloodTypeBadge bloodType={formData.bloodType as BloodType} size="sm" />
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Units Needed</span>
            <span className="font-medium">{formData.unitsNeeded}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Urgency</span>
            <Badge variant={formData.urgency === 'critical' ? 'danger' : formData.urgency === 'urgent' ? 'warning' : 'info'}>
              {formData.urgency.charAt(0).toUpperCase() + formData.urgency.slice(1)}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Location</span>
            <span className="font-medium">{formData.location.city}, {formData.location.state}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Hospital</span>
            <span className="font-medium">{formData.hospitalName || 'Not specified'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="relative flex items-center">
                    <div
                      className={`
                        w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm
                        ${currentStep >= step
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-500'}
                      `}
                    >
                      {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
                    </div>
                    {step < 3 && (
                      <div
                        className={`
                          absolute left-1/2 top-1/2 -translate-y-1/2 w-full h-0.5
                          ${currentStep > step ? 'bg-primary-600' : 'bg-gray-200'}
                        `}
                        style={{ width: '100%', marginLeft: '5px' }}
                      />
                    )}
                  </div>
                  <span className={`
                    absolute bottom-[-30px] left-1/2 -translate-x-1/2 text-xs font-medium whitespace-nowrap
                    ${currentStep >= step ? 'text-primary-600' : 'text-gray-500'}
                  `}>
                    {step === 1 && 'Blood Details'}
                    {step === 2 && 'Patient & Hospital'}
                    {step === 3 && 'Contact & Submit'}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          <Card className="p-6 sm:p-8">
            <form onSubmit={handleSubmit}>
              {currentStep === 1 && step1Fields}
              {currentStep === 2 && step2Fields}
              {currentStep === 3 && step3Fields}

              <div className="mt-8 flex items-center justify-between pt-6 border-t border-gray-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
                  disabled={currentStep === 1}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>

                <div className="flex gap-3">
                  {currentStep < 3 ? (
                    <Button
                      type="button"
                      onClick={() => {
                        if (validateStep(currentStep)) {
                          setCurrentStep(prev => prev + 1);
                        }
                      }}
                    >
                      Continue
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      isLoading={isSubmitting}
                      className="w-full sm:w-auto"
                      leftIcon={<Droplet className="w-4 h-4" />}
                    >
                      Submit Request
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </Card>

          {/* Emergency Notice */}
          <Card variant="outlined" className="mt-6 p-6 border-red-200 bg-red-50">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-800">Emergency Situation?</h3>
                <p className="text-red-700 mt-1">
                  If this is a life-threatening emergency, please call <strong>108</strong> (ambulance) or visit the nearest
                  hospital emergency department immediately. BloodConnect is not a substitute for emergency medical services.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}