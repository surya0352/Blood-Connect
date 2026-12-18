import { Link } from 'react-router-dom';
import { Heart, Globe, MessageSquare, Users, Mail, Phone, MapPin, Briefcase } from 'lucide-react';

const footerLinks = {
  product: [
    { label: 'Find Donors', href: '/find-donors' },
    { label: 'Request Blood', href: '/request-blood' },
    { label: 'Hospitals & Blood Banks', href: '/hospitals' },
    { label: 'Blood Compatibility', href: '/compatibility' },
    { label: 'Mobile App', href: '/app' },
  ],
  support: [
    { label: 'Help Center', href: '/help' },
    { label: 'Safety Guidelines', href: '/safety' },
    { label: 'Eligibility Criteria', href: '/eligibility' },
    { label: 'FAQs', href: '/faq' },
    { label: 'Contact Us', href: '/contact' },
  ],
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Mission', href: '/mission' },
    { label: 'Blog', href: '/blog' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Data Protection', href: '/data-protection' },
  ],
};

const socialLinks = [
  { icon: Globe, href: 'https://facebook.com/bloodconnect', label: 'Facebook' },
  { icon: MessageSquare, href: 'https://twitter.com/bloodconnect', label: 'Twitter' },
  { icon: Users, href: 'https://instagram.com/bloodconnect', label: 'Instagram' },
  { icon: Briefcase, href: 'https://linkedin.com/company/bloodconnect', label: 'LinkedIn' },
];

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6" aria-label="BloodConnect Home">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Heart className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">BloodConnect</span>
            </Link>
            <p className="text-gray-400 mb-6 max-w-sm">
              Connecting blood donors with those in need. Every donation saves lives. Join our community of life-savers today.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-white font-semibold mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info & Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-primary-500" />
              <div>
                <p className="text-white font-medium">Headquarters</p>
                <p className="text-sm text-gray-400">New Delhi, India</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-6 h-6 text-primary-500" />
              <div>
                <p className="text-white font-medium">Helpline</p>
                <p className="text-sm text-gray-400">1800-XXX-XXXX</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-6 h-6 text-primary-500" />
              <div>
                <p className="text-white font-medium">Email</p>
                <p className="text-sm text-gray-400">support@bloodconnect.org</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <p>&copy; 2024 BloodConnect. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>Made with <Heart className="w-4 h-4 text-red-500" /> for saving lives</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}