import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 pt-16 pb-12 border-t border-navy-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Call to action strip */}
        <div className="mb-14 p-8 rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 border border-navy-700/80 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="inline-block px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-wider mb-1">
              SuperFast Freight Network
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              GO LOADED. COME LOADED.
            </h3>
            <p className="text-sm text-slate-400">
              Move your cargo anywhere in Assam without delay or find profitable return loads for your truck.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              to="/book"
              className="px-6 py-3.5 rounded-xl font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/25 transition-all text-sm flex items-center gap-2 hover:scale-105"
            >
              <span>Book a Truck</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/driver-dashboard"
              className="px-6 py-3.5 rounded-xl font-bold bg-navy-800 hover:bg-navy-700 text-white border border-navy-700 transition-all text-sm"
            >
              Find Loads
            </Link>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-md">
                <Truck className="w-5 h-5 transform -scale-x-100" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                SUPER<span className="text-brand-500">FAST</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              India's transparent commercial truck rental and load matching platform for Assam. Connecting business shippers, tea gardens, wholesalers, and fleet owners directly.
            </p>
            <div className="flex flex-col gap-2 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
                <span>GS Road, Christian Basti, Guwahati, Assam 781005</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 361 299 0199 / +91 98540 12345</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>support@thesuperfast.in</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* For Shippers */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              For Customers
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/book" className="hover:text-white transition-colors">
                  Book a Truck
                </Link>
              </li>
              <li>
                <Link to="/trucks" className="hover:text-white transition-colors">
                  View Truck Types
                </Link>
              </li>
              <li>
                <Link to="/customer-dashboard" className="hover:text-white transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth?tab=register&role=customer" className="hover:text-white transition-colors">
                  Customer Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* For Truck Owners */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              For Truck Owners
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/driver-dashboard" className="hover:text-white transition-colors">
                  Find Matching Loads
                </Link>
              </li>
              <li>
                <Link to="/driver-dashboard?tab=return" className="hover:text-white transition-colors text-emerald-400 font-semibold">
                  Don't Return Empty
                </Link>
              </li>
              <li>
                <Link to="/auth?tab=register&role=driver" className="hover:text-white transition-colors">
                  Attach Your Truck
                </Link>
              </li>
              <li>
                <Link to="/driver-dashboard?tab=earnings" className="hover:text-white transition-colors">
                  Earnings & History
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom credits */}
        <div className="pt-8 border-t border-navy-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} SuperFast Logistics Private Limited. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-slate-400">Assam's #1 Truck Logistics Platform</span>
            <span>•</span>
            <span>Made with pride in Assam</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
