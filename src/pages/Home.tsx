import React from 'react';
import { Link } from 'react-router-dom';
import { Header, Footer } from '../components/layout';
import { Button, Card, Badge } from '../components/ui';
import { StatsCard, StatsGrid } from '../components/features';
import { BloodTypeBadge } from '../components/features';
import { Heart, Droplet, Users, Shield, MapPin, Clock, ArrowRight, CheckCircle, Star, TrendingUp, User } from 'lucide-react';

const stats = [
  {
    title: 'Active Donors',
    value: '50,000+',
    change: 12,
    changeLabel: 'vs last month',
    icon: <Users className="w-6 h-6" />,
    iconColor: 'text-primary-600',
    bgColor: 'bg-primary-50',
    trend: 'up' as const,
  },
  {
    title: 'Lives Saved',
    value: '12,500+',
    change: 8,
    changeLabel: 'this year',
    icon: <Heart className="w-6 h-6" />,
    iconColor: 'text-red-600',
    bgColor: 'bg-red-50',
    trend: 'up' as const,
  },
  {
    title: 'Blood Requests',
    value: '3,200+',
    change: 5,
    changeLabel: 'active now',
    icon: <Droplet className="w-6 h-6" />,
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-50',
    trend: 'up' as const,
  },
  {
    title: 'Partner Hospitals',
    value: '500+',
    change: 3,
    changeLabel: 'nationwide',
    icon: <Shield className="w-6 h-6" />,
    iconColor: 'text-green-600',
    bgColor: 'bg-green-50',
    trend: 'up' as const,
  },
];

const features = [
  {
    icon: MapPin,
    title: 'Find Nearby Donors',
    description: 'Locate verified blood donors within your area using our intelligent location-based matching system.',
    color: 'text-primary-600',
    bgColor: 'bg-primary-50',
  },
  {
    icon: Clock,
    title: 'Real-time Requests',
    description: 'Post urgent blood requests and get matched with compatible donors in minutes, not hours.',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
  },
  {
    icon: Shield,
    title: 'Verified Profiles',
    description: 'All donors undergo verification and health screening for safe, reliable blood donations.',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
  },
  {
    icon: Users,
    title: 'Community Support',
    description: 'Join a caring community of donors and recipients helping each other in times of need.',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
];

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Recipient - Mumbai',
    content: 'BloodConnect helped me find O- blood for my father\'s emergency surgery within 2 hours. The donor reached the hospital before us. Truly a lifesaver!',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
  },
  {
    name: 'Rajesh Kumar',
    role: 'Regular Donor - Delhi',
    content: 'I\'ve donated 8 times through this platform. The process is seamless, and knowing exactly who you\'re helping makes it incredibly rewarding.',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rajesh',
  },
  {
    name: 'Dr. Anjali Mehta',
    role: 'Blood Bank Director - AIIMS',
    content: 'BloodConnect has revolutionized how we manage blood requests. The real-time matching and verified donor network have significantly reduced our response time.',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anjali',
  },
];

export function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-red-50" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ef4444%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
            <div className="max-w-3xl">
              <Badge variant="primary" className="mb-6 animate-in fade-in">
                <Droplet className="w-3 h-3 mr-1.5" />
                Now serving 500+ hospitals across India
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6 animate-in slide-up">
                Connect with <span className="text-primary-600">Life-Saving</span> Blood Donors Near You
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 mb-8 animate-in slide-up" style={{ animationDelay: '100ms' }}>
                BloodConnect bridges the gap between blood donors and those in urgent need. Find compatible donors, request blood, and save lives – all in one platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 animate-in slide-up" style={{ animationDelay: '200ms' }}>
                <Link to="/find-donors">
                  <Button size="lg" className="w-full sm:w-auto" leftIcon={<Droplet className="w-5 h-5" />}>
                    Find Donors Now
                  </Button>
                </Link>
                <Link to="/request-blood">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto" leftIcon={<Heart className="w-5 h-5" />}>
                    Request Blood
                  </Button>
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-gray-500 animate-in slide-up" style={{ animationDelay: '300ms' }}>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>100% Verified Donors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Average 15min Response</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>Free to Use</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white border-y border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <StatsGrid>
              {stats.map((stat, index) => (
                <StatsCard key={index} {...stat} />
              ))}
            </StatsGrid>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
              <p className="text-lg text-gray-600">Three simple steps to connect with donors or request blood</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: '01',
                  title: 'Create Your Profile',
                  description: 'Sign up as a donor or recipient. Add your blood type, location, and availability. Verification takes just a few minutes.',
                  icon: User,
                  color: 'text-primary-600',
                  bgColor: 'bg-primary-50',
                },
                {
                  step: '02',
                  title: 'Find or Request',
                  description: 'Search for compatible donors near you or post an urgent blood request. Our smart matching finds the best matches instantly.',
                  icon: MapPin,
                  color: 'text-red-600',
                  bgColor: 'bg-red-50',
                },
                {
                  step: '03',
                  title: 'Connect & Save Lives',
                  description: 'Contact matched donors directly, coordinate with hospitals, and track the donation process. Every connection saves a life.',
                  icon: Heart,
                  color: 'text-green-600',
                  bgColor: 'bg-green-50',
                },
              ].map((item, index) => (
                <Card key={index} className="p-6 relative overflow-hidden" padding="none">
                  <div className="absolute top-0 right-0 text-6xl font-bold text-gray-100">{item.step}</div>
                  <div className="relative">
                    <div className={`w-14 h-14 rounded-xl ${item.bgColor} flex items-center justify-center mb-4`}>
                      <item.icon className={`w-7 h-7 ${item.color}`} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Why Choose BloodConnect</h2>
              <p className="text-lg text-gray-600">Built for speed, safety, and reliability</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="p-6 hover:shadow-xl transition-shadow h-full">
                  <div className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4`}>
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Blood Types */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">All Blood Types Supported</h2>
              <p className="text-lg text-gray-600">Find compatible donors for any blood type</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {bloodTypes.map((type) => (
                <Link key={type} to={`/find-donors?bloodType=${type}`} className="group">
                  <Card className="p-6 text-center hover:shadow-lg transition-shadow group-hover:border-primary-200">
                    <BloodTypeBadge bloodType={type} size="lg" className="mb-2" />
                    <p className="text-sm text-gray-600 group-hover:text-primary-600 transition-colors">
                      Find {type} donors
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Trusted by Thousands</h2>
              <p className="text-lg text-gray-600">Real stories from our community</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="p-6 h-full">
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: testimonial.rating }, (_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-6 italic">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="font-medium text-gray-900">{testimonial.name}</p>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Make a Difference?</h2>
            <p className="text-lg text-primary-100 mb-8 max-w-2xl mx-auto">
              Join 50,000+ verified donors saving lives across India. Whether you need blood or want to donate, BloodConnect is here to help.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register?role=donor">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto" leftIcon={<Heart className="w-5 h-5" />}>
                  Register as Donor
                </Button>
              </Link>
              <Link to="/request-blood">
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-white text-white hover:bg-white/10" leftIcon={<Droplet className="w-5 h-5" />}>
                  Request Blood
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}