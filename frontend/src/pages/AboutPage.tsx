import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Truck, 
  MapPin, 
  ShieldCheck, 
  Users, 
  Heart, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="py-12 sm:py-16 space-y-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Made in Assam, for India</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          Modernizing Freight Logistics Across Assam
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          SuperFast was founded with a singular mission: to eliminate empty return trips for truck owners while providing businesses with fast, reliable, and fairly priced truck transport.
        </p>
      </div>

      {/* Story Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center bg-white dark:bg-navy-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-navy-800 shadow-sm">
        <div className="space-y-6">
          <span className="text-xs font-black uppercase tracking-wider text-brand-500">
            Our Story & Mission
          </span>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            "GO LOADED. COME LOADED."
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every day on Assam's highways — from Guwahati to Dibrugarh, Tinsukia, Jorhat, and Tezpur — hundreds of trucks return empty after delivering tea, petroleum, or machinery.
          </p>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Meanwhile, small businesses, farmers, and distributors struggle to find affordable trucks on short notice, often paying exorbitant one-way rates that cover the cost of the driver's empty journey home.
          </p>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-semibold text-slate-800 dark:text-slate-100">
            SuperFast solves this by seamlessly matching shippers with trucks already heading in that direction. Drivers earn more, shippers save up to 35%, and carbon emissions are cut significantly.
          </p>
        </div>

        <div className="relative rounded-2xl overflow-hidden shadow-2xl h-80 sm:h-96">
          <img
            src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1000&q=80"
            alt="Commercial Truck on Assam Highway"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent flex flex-col justify-end p-6 text-white">
            <span className="text-xs uppercase font-bold tracking-widest text-brand-400">Assam Freight Network</span>
            <span className="text-lg font-bold">14,000+ Completed Trips Across 32 Assam Districts</span>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Our Core Commitments
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Built on values of trust, transparency, and grassroots empowerment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Fair & Transparent Rates</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              No hidden fees, no broker cuts. Both shipper and truck owner agree directly on prices with complete visibility into distance and payload.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Driver First Philosophy</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              We empower local fleet owners and independent drivers with technology that gives them access to guaranteed return loads and fast digital payments.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Deep Assam Regional Roots</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              From the tea gardens of Tinsukia and Dibrugarh to the river ports of Guwahati, we understand Northeast terrain, permits, and seasonal logistics.
            </p>
          </div>

        </div>
      </div>

      {/* CTA Strip */}
      <div className="text-center p-10 rounded-3xl bg-gradient-to-r from-brand-600 to-amber-600 text-white shadow-xl space-y-6">
        <h2 className="text-3xl font-black">
          Ready to experience hassle-free truck booking?
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/book"
            className="px-8 py-3.5 rounded-xl font-bold bg-white text-brand-700 hover:bg-slate-100 shadow-lg transition-all text-sm"
          >
            Book a Truck Today
          </Link>
          <Link
            to="/auth?tab=register&role=driver"
            className="px-8 py-3.5 rounded-xl font-bold bg-navy-900 text-white hover:bg-navy-800 transition-all text-sm"
          >
            Register as a Truck Owner
          </Link>
        </div>
      </div>

    </div>
  );
};
