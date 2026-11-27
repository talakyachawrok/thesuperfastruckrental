import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { POPULAR_CITIES, INDIAN_TRUCK_METADATA } from '../data/mockData';
import { BookingModal } from '../components/trucks/BookingModal';
import { 
  Truck, 
  MapPin, 
  Calendar, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  RotateCcw, 
  ArrowRight, 
  CheckCircle2, 
  Weight, 
  Box,
  Layers,
  PhoneCall,
  Check
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { trucks, addToast } = useData();
  const navigate = useNavigate();

  // Route selector
  const [pickupCity, setPickupCity] = useState('Guwahati, Assam');
  const [destCity, setDestCity] = useState('Dibrugarh, Assam');
  const [selectedTruckForBooking, setSelectedTruckForBooking] = useState<any>(null);

  // Return Load Interaction
  const [acceptedReturnLoadId, setAcceptedReturnLoadId] = useState<string | null>(null);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/book?pickup=${encodeURIComponent(pickupCity)}&destination=${encodeURIComponent(destCity)}`);
  };

  const handleAcceptReturnDeal = (id: string, route: string, price: string) => {
    setAcceptedReturnLoadId(id);
    addToast({
      type: 'success',
      title: 'Return Load Claimed!',
      message: `You claimed the ${route} load for ${price}. Redirecting to dispatch...`,
    });
    setTimeout(() => {
      navigate('/driver-dashboard');
    }, 1200);
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 bg-gradient-to-b from-navy-950 via-navy-900 to-slate-900 text-white overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-80 bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-navy-800/80 border border-brand-500/30 text-brand-400 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Assam's Trusted Truck Booking & Load Network</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight sm:leading-none">
            Find the Right Truck. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-brand-500 to-amber-300">
              Move Your Goods.
            </span>
          </h1>

          {/* Supporting Text */}
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Book a truck for your goods or find loads for your truck with SuperFast.
          </p>

          {/* TWO PRIMARY BUTTONS */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/book"
              className="w-full sm:w-auto px-10 py-4 rounded-2xl font-black text-base bg-brand-500 hover:bg-brand-600 text-white shadow-xl shadow-brand-500/30 hover:scale-105 transition-all flex items-center justify-center gap-2.5 uppercase tracking-wide"
            >
              <Truck className="w-5 h-5 transform -scale-x-100" />
              <span>BOOK A TRUCK</span>
            </Link>

            <Link
              to="/driver-dashboard"
              className="w-full sm:w-auto px-10 py-4 rounded-2xl font-black text-base bg-navy-800 hover:bg-navy-700 text-white border border-navy-700 hover:scale-105 transition-all flex items-center justify-center gap-2.5 uppercase tracking-wide"
            >
              <RotateCcw className="w-5 h-5 text-emerald-400" />
              <span>FIND LOADS</span>
            </Link>
          </div>

          {/* Quick Route Search Bar */}
          <div className="pt-8 max-w-4xl mx-auto">
            <form onSubmit={handleQuickSearch} className="bg-white dark:bg-navy-900 p-4 sm:p-5 rounded-3xl shadow-2xl border border-slate-200 dark:border-navy-700 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-500" />
                  Pickup Location
                </label>
                <select
                  value={pickupCity}
                  onChange={(e) => setPickupCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  Destination Location
                </label>
                <select
                  value={destCity}
                  onChange={(e) => setDestCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-brand-500 hover:bg-brand-600 text-white shadow-md shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Check Available Trucks</span>
                </button>
              </div>

            </form>
          </div>

        </div>
      </section>

      {/* 2. HOW IT WORKS IN 3 SIMPLE STEPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-500">
            SIMPLE & FAST
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            How SuperFast Works
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Built for ordinary Indian business owners and commercial truck drivers.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* For Customers */}
          <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black">
                  <Box className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">For Customers & Shippers</h3>
                  <p className="text-xs text-slate-500">Need to move cargo or shift goods</p>
                </div>
              </div>
              <Link to="/book" className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline">
                Book a Truck →
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Enter pickup and destination</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select where your goods are and where they need to go in Assam.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Choose the suitable truck</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Pick from Chhota Hathi, Bolero, Tata 407, Eicher, or multi-axle heavy trucks.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Book and track your delivery</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Get instant confirmation, live GPS tracking, and digital proof of delivery.
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/book"
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-brand-500 dark:hover:bg-brand-600 font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <span>Start Customer Booking</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* For Truck Owners */}
          <div className="p-8 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">For Truck Owners & Drivers</h3>
                  <p className="text-xs text-slate-500">Have a commercial truck or fleet</p>
                </div>
              </div>
              <Link to="/driver-dashboard" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline">
                Find Loads →
              </Link>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Set your route</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Enter your current town and destination to broadcast vehicle availability.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Find matching loads</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    See ready loads posted along your route. Accept the price or quote your own.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Earn and find return loads</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Don't return empty. Get backhaul loads near your drop location automatically.
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/driver-dashboard"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20"
            >
              <span>Open Truck Owner Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* 3. INDIAN COMMERCIAL TRUCK TYPES SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-500">
              COMMERCIAL FLEET
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              Popular Indian Truck Categories
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Choose the exact vehicle tailored to your cargo weight and volume.
            </p>
          </div>
          <Link
            to="/trucks"
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 shrink-0"
          >
            <span>View All Trucks in Assam</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Truck Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {INDIAN_TRUCK_METADATA.slice(0, 8).map((truck) => (
            <div
              key={truck.id}
              className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-brand-500/50 transition-all flex flex-col group"
            >
              {/* Image */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                <img
                  src={truck.image}
                  alt={truck.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 bg-navy-950/85 backdrop-blur-sm text-white text-[11px] font-black uppercase px-2.5 py-1 rounded-lg">
                  {truck.capacityText}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-black text-base text-slate-900 dark:text-white group-hover:text-brand-500 transition-colors">
                    {truck.name}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <strong className="text-slate-700 dark:text-slate-300">Suitable Goods:</strong> {truck.suitableGoods}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-navy-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Base Rate</span>
                    <div className="text-sm font-black text-brand-600 dark:text-brand-400">
                      ₹{truck.baseRatePerKm}<span className="text-[10px] font-normal text-slate-500">/km</span>
                    </div>
                  </div>
                  <Link
                    to={`/book?truckType=${encodeURIComponent(truck.name)}`}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    Select Truck
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View all trucks CTA */}
        <div className="text-center pt-2">
          <Link
            to="/trucks"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 text-slate-800 dark:text-white font-bold text-xs hover:border-brand-500 transition-all shadow-sm"
          >
            <span>View All 13 Indian Truck Categories</span>
            <ArrowRight className="w-4 h-4 text-brand-500" />
          </Link>
        </div>
      </section>

      {/* 4. SIGNATURE FEATURE: "DON'T RETURN EMPTY" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-emerald-950 via-navy-900 to-navy-950 text-white border border-emerald-500/30 shadow-2xl relative overflow-hidden space-y-8">
          
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Signature SuperFast Advantage</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              DON'T RETURN EMPTY.
            </h2>
            <p className="text-base sm:text-lg text-emerald-100 font-medium leading-relaxed">
              Find your next load near your current location. Truck owners double their earnings, and shippers save up to 35% on return routes.
            </p>
          </div>

          {/* Interactive Return Load Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            
            {/* Card 1 */}
            <div className="p-5 rounded-2xl bg-navy-900/90 border border-emerald-500/40 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded">
                  Return Route Available
                </span>
                <span className="text-xs text-slate-400">Pickup: 8 km away</span>
              </div>
              <div>
                <div className="text-xl font-black text-white flex items-center gap-2">
                  <span>Dibrugarh</span>
                  <span className="text-emerald-400">→</span>
                  <span>Guwahati</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">10 Ton Truck Required • Tomorrow Morning</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-navy-800">
                <div className="text-2xl font-black text-emerald-400">
                  ₹17,500
                </div>
                <button
                  onClick={() => handleAcceptReturnDeal('ret-1', 'Dibrugarh → Guwahati', '₹17,500')}
                  disabled={acceptedReturnLoadId === 'ret-1'}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                    acceptedReturnLoadId === 'ret-1'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-navy-950 shadow-md shadow-emerald-500/20'
                  }`}
                >
                  {acceptedReturnLoadId === 'ret-1' ? 'CLAIMED ✓' : 'ACCEPT LOAD'}
                </button>
              </div>
            </div>

            {/* Card 2 */}
            <div className="p-5 rounded-2xl bg-navy-900/90 border border-emerald-500/40 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded">
                  Same Day Backhaul
                </span>
                <span className="text-xs text-slate-400">Pickup: 5 km away</span>
              </div>
              <div>
                <div className="text-xl font-black text-white flex items-center gap-2">
                  <span>Dibrugarh</span>
                  <span className="text-emerald-400">→</span>
                  <span>Jorhat</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">Eicher 17 Feet • Ready Today</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-navy-800">
                <div className="text-2xl font-black text-emerald-400">
                  ₹11,000
                </div>
                <Link
                  to="/driver-dashboard"
                  className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-navy-800 hover:bg-navy-700 text-white border border-navy-700 transition-all"
                >
                  VIEW LOAD
                </Link>
              </div>
            </div>

            {/* Card 3 */}
            <div className="p-5 rounded-2xl bg-navy-900/90 border border-emerald-500/40 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded">
                  Tea Garden Route
                </span>
                <span className="text-xs text-slate-400">Pickup: 12 km away</span>
              </div>
              <div>
                <div className="text-xl font-black text-white flex items-center gap-2">
                  <span>Tinsukia</span>
                  <span className="text-emerald-400">→</span>
                  <span>Guwahati</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">12 Wheeler • CTC Tea consignment</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-navy-800">
                <div className="text-2xl font-black text-emerald-400">
                  ₹22,000
                </div>
                <Link
                  to="/driver-dashboard"
                  className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider bg-navy-800 hover:bg-navy-700 text-white border border-navy-700 transition-all"
                >
                  VIEW LOAD
                </Link>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Booking Modal */}
      {selectedTruckForBooking && (
        <BookingModal
          truck={selectedTruckForBooking}
          onClose={() => setSelectedTruckForBooking(null)}
        />
      )}

    </div>
  );
};
