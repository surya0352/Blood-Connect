import React, { useState } from 'react';
import { Header, Footer } from '../components/layout';
import { Card, Badge, Button, Input, Textarea } from '../components/ui';
import { useToast } from '../components/ui/Toast';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      type: 'success',
      title: 'Message Received',
      message: 'Thank you for contacting BloodConnect support.',
    });
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-16">
        <section className="bg-white border-b border-gray-100">
          <div className="w-full px-4 sm:px-6 lg:px-10 py-12">
            <Badge variant="primary" className="mb-3">Support • Contact Us</Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Contact Us</h1>
            <p className="text-lg text-gray-600 max-w-4xl">
              Need help with an account, blood request coordination, or reporting an issue? Get in touch below.
            </p>
          </div>
        </section>

        <section className="py-10">
          <div className="w-full px-4 sm:px-6 lg:px-10 grid md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-5">
              <h2 className="text-xl font-semibold text-gray-900">Support Channels</h2>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Testing Region</p>
                    <p className="text-gray-600">Ghaziabad & Delhi NCR, India</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Emergency Ambulance (India)</p>
                    <p className="text-gray-600">Dial 108 for medical emergencies</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-gray-900">Email</p>
                    <p className="text-gray-600">support@bloodconnect.org</p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
                <Textarea
                  label="Message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  rows={4}
                  required
                />
                <Button type="submit" leftIcon={<Send className="w-4 h-4" />}>
                  Send Message
                </Button>
              </form>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
