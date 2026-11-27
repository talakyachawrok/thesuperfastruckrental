import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  Truck, 
  ShieldCheck, 
  RotateCcw, 
  Clock, 
  DollarSign, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  PhoneCall,
  Navigation
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'customer' | 'driver'>('customer');

  return (
    <div className="py-12 sm:py-16 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simple Logistics for Everyone</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          How SuperFast Works
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
          Whether you need to transport goods or have an empty truck looking for cargo, SuperFast makes booking and route matching happen in minutes.
        </p>

        {/* Tab Selector */}
        <div className="inline-flex p-1.5 rounded-2xl bg-slate-200/80 dark:bg-navy-900 border border-slate-300 dark:border-navy-700 mt-4">
          <button
            onClick={() => setActiveTab('customer')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'customer'
                ? 'bg-white dark:bg-brand-500 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            For Customers & Shippers
          </button>
          <button
            onClick={() => setActiveTab('driver')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'driver'
                ? 'bg-white dark:bg-brand-500 text-slate-900 dark:text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            For Truck Owners & Drivers
          </button>
        </div>
      </div>

      {/* Content based on Active Tab */}
      {activeTab === 'customer' ? (
        <div className="space-y-12">
          
          {/* 3 Simple Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                01
              </div>
              <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-6">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                1. Enter Pickup & Destination
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Choose your pickup town (like Guwahati, Dibrugarh, Tinsukia, or Jorhat) and where your goods need to go. Specify your goods type and weight.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                02
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6">
                <Truck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                2. Choose the Suitable Truck
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Select from real Indian commercial vehicles — Tata Ace, Bolero Pickup, Tata 407, Eicher, or 6 to 14 Wheeler heavy trucks. Compare transparent rates per kilometer.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                03
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                3. Book & Track Delivery
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Confirm your booking instantly or receive competitive bids from verified local drivers. Track your shipment at every milestone until delivery with signed POD.
              </p>
            </div>

          </div>

          {/* CTA */}
          <div className="text-center pt-4">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base bg-brand-500 hover:bg-brand-600 text-white shadow-xl shadow-brand-500/25 transition-all hover:scale-105"
            >
              <span>Book a Truck Now</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

        </div>
      ) : (
        <div className="space-y-12">
          
          {/* 3 Simple Steps for Drivers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                01
              </div>
              <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-6">
                <Navigation className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                1. Set Your Route
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Tell us where your truck is right now and where you are traveling. SuperFast registers your vehicle availability in real time.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                02
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6">
                <DollarSign className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                2. Find Matching Loads
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                See verified loads posted by tea estates, distributors, and local businesses along your highway route. Accept the customer's price or submit your own quote.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm relative overflow-hidden group hover:border-brand-500/50 transition-all">
              <div className="text-6xl font-black text-slate-100 dark:text-navy-800 absolute -right-2 -bottom-4 select-none">
                03
              </div>
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6">
                <RotateCcw className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                3. Earn & Find Return Loads
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Never return empty. Once you unload at your destination, SuperFast automatically finds and alerts you of return cargo ready for pickup near you.
              </p>
            </div>

          </div>

          {/* CTA */}
          <div className="text-center pt-4">
            <Link
              to="/driver-dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/25 transition-all hover:scale-105"
            >
              <span>Find Matching Loads Now</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

        </div>
      )}

      {/* Trust & Transparency Feature Cards */}
      <div className="pt-10 border-t border-slate-200 dark:border-navy-800">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-8">
          Why Businesses and Fleet Owners Trust SuperFast
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-3">
            <CheckCircle2 className="w-6 h-6 text-brand-500" />
            <h4 className="font-bold text-base text-slate-900 dark:text-white">Zero Broker Commission</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Direct connection between shipper and truck owner with 100% transparent rates.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-3">
            <ShieldCheck className="w-6 h-6 text-emerald-500" />
            <h4 className="font-bold text-base text-slate-900 dark:text-white">Verified Vehicles & Drivers</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Commercial registration and driver credentials checked for safe transit.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-3">
            <RotateCcw className="w-6 h-6 text-cyan-500" />
            <h4 className="font-bold text-base text-slate-900 dark:text-white">Don't Return Empty</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Proprietary backhaul matching saves shippers up to 35% and increases driver income.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-3">
            <Clock className="w-6 h-6 text-amber-500" />
            <h4 className="font-bold text-base text-slate-900 dark:text-white">24/7 Assam Support</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Local dispatch support speaking Assamese, Hindi, and English along all corridors.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
