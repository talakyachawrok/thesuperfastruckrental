import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { useData } from '../context/DataContext';

export const ContactPage: React.FC = () => {
  const { addToast } = useData();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [userType, setUserType] = useState<'shipper' | 'truck_owner' | 'other'>('shipper');
  const [city, setCity] = useState('Guwahati, Assam');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    addToast({
      type: 'success',
      title: 'Message Sent Successfully!',
      message: 'Our Assam dispatch coordinator will call you back within 15 minutes.',
    });
  };

  return (
    <div className="py-12 sm:py-16 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>We're Here to Help</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Contact SuperFast Support
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
          Have questions about booking a truck, registering your vehicle, or getting an enterprise quote? Reach our 24/7 Assam control center.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Contact Info Cards */}
        <div className="space-y-6">
          
          <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Helpline & WhatsApp</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Direct dispatch line for instant assistance</p>
            <div className="space-y-1 pt-1 font-semibold text-sm text-slate-800 dark:text-slate-200">
              <div>+91 361 299 0199 (Landline)</div>
              <div>+91 98540 12345 (24/7 Mobile)</div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Email Inquiries</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">For bookings, vendor onboarding, and partnerships</p>
            <div className="space-y-1 pt-1 font-semibold text-sm text-slate-800 dark:text-slate-200">
              <div>support@thesuperfast.in</div>
              <div>dispatch@thesuperfast.in</div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Assam Operations Center</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              GS Road, Christian Basti, Near Rajiv Bhawan, Guwahati, Assam 781005
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-600 font-bold pt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Control Room: Open 24 Hours / 7 Days</span>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 bg-white dark:bg-navy-900 rounded-3xl p-8 sm:p-10 border border-slate-200 dark:border-navy-800 shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Thank You, {name}!</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                We have received your details. One of our regional dispatch officers will contact you at <strong>{phone}</strong> shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-6 py-2.5 rounded-xl text-sm font-bold bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Send Us a Direct Message</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Fill in your details and our team will get in touch with you immediately.
                </p>
              </div>

              {/* User Type Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">I am a:</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setUserType('shipper')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      userType === 'shipper'
                        ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400'
                        : 'border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Cargo Shipper
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType('truck_owner')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      userType === 'truck_owner'
                        ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400'
                        : 'border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Truck Owner
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType('other')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      userType === 'other'
                        ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400'
                        : 'border-slate-200 dark:border-navy-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    General Inquiry
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Bhaskar Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98540 XXXXX"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email Address (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Your City / Location</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Tinsukia, Assam"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Message / Requirement Details</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you want to move or what truck you operate..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Message</span>
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
};
