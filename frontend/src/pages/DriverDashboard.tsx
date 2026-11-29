import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { LoadRequest, Booking, Truck } from '../types';
import { POPULAR_CITIES, INDIAN_TRUCK_METADATA } from '../data/mockData';
import { DriverOfferModal } from '../components/loads/DriverOfferModal';
import { TrackingMilestoneModal } from '../components/bookings/TrackingMilestoneModal';
import { 
  Truck as TruckIcon, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  Sparkles, 
  Search, 
  ArrowRight,
  TrendingUp,
  Phone,
  Eye,
  Check,
  Zap,
  Navigation
} from 'lucide-react';

export const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const { loads, trucks, bookings, submitDriverOffer, toggleTruckAvailability, updateBookingMilestone, addToast } = useData();

  // Selected or active driver truck
  const myTruck = trucks.find(t => t.driverId === user?.id) || trucks[0];

  // SECTION 5: "WHERE ARE YOU GOING?" Form state
  const [currentLocation, setCurrentLocation] = useState('Guwahati, Assam');
  const [destination, setDestination] = useState('Dibrugarh, Assam');
  const [selectedTruckName, setSelectedTruckName] = useState('10 Wheeler Truck');
  const [availableFromDate, setAvailableFromDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });

  const [hasSearched, setHasSearched] = useState(true);
  const [activeTab, setActiveTab] = useState<'loads' | 'trips' | 'earnings'>('loads');

  // Modals & detail view state
  const [selectedLoadForOffer, setSelectedLoadForOffer] = useState<LoadRequest | null>(null);
  const [selectedLoadForDetails, setSelectedLoadForDetails] = useState<LoadRequest | null>(null);
  const [selectedBookingForTracking, setSelectedBookingForTracking] = useState<Booking | null>(null);

  // Return load claimed state
  const [claimedReturnId, setClaimedReturnId] = useState<string | null>(null);

  // Available open loads
  const openLoads = loads.filter(l => l.status === 'open' || l.status === 'bids_received');

  // Smart matching filter
  const matchingLoads = openLoads.filter(l => {
    // If destination matches or generic match
    const matchesDest = l.destinationCity.toLowerCase().includes(destination.split(',')[0].toLowerCase().trim()) ||
      l.originCity.toLowerCase().includes(currentLocation.split(',')[0].toLowerCase().trim());
    return matchesDest;
  });

  const displayedMatchingLoads = matchingLoads.length > 0 ? matchingLoads : openLoads;

  // Active trips & completed
  const myBookings = bookings.filter(b => b.driverId === myTruck.driverId || b.driverName === user?.name || b.truckId === myTruck.id);
  const activeTrips = myBookings.filter(b => b.status !== 'delivered' && b.status !== 'completed');
  const completedTrips = myBookings.filter(b => b.status === 'delivered' || b.status === 'completed');
  const totalEarnings = myBookings.reduce((sum, b) => sum + b.finalPrice, 0);

  const handleSearchMatchingLoads = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    setActiveTab('loads');
    addToast({
      type: 'info',
      title: 'Searching Route Corridor',
      message: `Scanning loads along ${currentLocation.split(',')[0]} ➔ ${destination.split(',')[0]}...`,
    });
  };

  const handleAcceptPrice = async (load: LoadRequest) => {
    try {
      await submitDriverOffer({
        loadRequestId: load.id,
        driverId: user?.id || myTruck.driverId || 'drv-01',
        driverName: user?.name || myTruck.driverName || 'Driver Partner',
        driverPhone: user?.phone || myTruck.driverPhone || '+91 98540 12345',
        driverAvatar: user?.avatar || myTruck.driverAvatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        driverRating: 4.95,
        truckId: myTruck.id,
        truckName: myTruck.name,
        truckType: myTruck.type,
        plateNumber: myTruck.plateNumber,
        offeredPrice: load.budgetMax,
        originalBudget: load.budgetMax,
        message: `Accepted shipper budget of ₹${load.budgetMax.toLocaleString()}. Ready for immediate dispatch.`,
        estimatedHours: 12,
      });

      addToast({
        type: 'success',
        title: 'Price Accepted & Bid Submitted!',
        message: `You accepted ${load.originCity} ➔ ${load.destinationCity} at ₹${load.budgetMax.toLocaleString()}. Bid placed in backend.`,
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Could Not Submit Bid',
        message: err.message || 'Error communicating with backend',
      });
    }
  };

  const handleClaimReturnLoad = (loadId: string, route: string, price: string) => {
    setClaimedReturnId(loadId);
    addToast({
      type: 'success',
      title: "Don't Return Empty Deal Claimed!",
      message: `You claimed ${route} for ${price}. Pickup coordinates dispatched to your phone.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Driver Profile Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm">
        <div className="flex items-center gap-3.5">
          <img
            src={user?.avatar || myTruck.driverAvatar}
            alt={user?.name || 'Driver'}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-brand-500 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-black tracking-wider bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded-full">
                Truck Partner
              </span>
              <span className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Commercial Permit</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-0.5">
              {user?.name || myTruck.driverName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Vehicle: <strong className="text-slate-800 dark:text-slate-200">{myTruck.name}</strong> • Plate: {myTruck.plateNumber}
            </p>
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => toggleTruckAvailability(myTruck.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              myTruck.isAvailable
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                : 'bg-slate-200 dark:bg-navy-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${myTruck.isAvailable ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
            <span>{myTruck.isAvailable ? 'Status: Ready for Loads' : 'Status: Off Duty'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 5: "WHERE ARE YOU GOING?" */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-950 to-slate-950 text-white rounded-3xl p-6 sm:p-10 border border-navy-800 shadow-2xl space-y-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-400">
            TRUCK ROUTE SETTER
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-1">
            WHERE ARE YOU GOING?
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Tell us your route and we will automatically find verified commercial loads along your highway.
          </p>
        </div>

        <form onSubmit={handleSearchMatchingLoads} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Current Location */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400" />
              Current Location
            </label>
            <select
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Destination */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              Destination
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* My Truck */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <TruckIcon className="w-3.5 h-3.5 text-blue-400" />
              My Truck
            </label>
            <select
              value={selectedTruckName}
              onChange={(e) => setSelectedTruckName(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {INDIAN_TRUCK_METADATA.map(t => (
                <option key={t.id} value={t.name}>
                  {t.name} ({t.capacityText})
                </option>
              ))}
            </select>
          </div>

          {/* Available From */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Available From
            </label>
            <input
              type="date"
              value={availableFromDate}
              onChange={(e) => setAvailableFromDate(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Big Action Button */}
          <div className="sm:col-span-2 lg:col-span-4 pt-2">
            <button
              type="submit"
              className="w-full py-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-black text-sm uppercase tracking-wider shadow-xl shadow-brand-500/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
            >
              <Search className="w-5 h-5" />
              <span>FIND MATCHING LOADS</span>
            </button>
          </div>

        </form>
      </section>

      {/* SECTION 7: SIGNATURE "DON'T RETURN EMPTY" PROMINENT FEATURE */}
      <section className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950 via-navy-900 to-navy-950 text-white border border-emerald-500/30 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase tracking-wider">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Signature Return Freight</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              DON'T RETURN EMPTY.
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100">
              Find your next load near your current location. Instant backhaul cargo ready for pickup:
            </p>
          </div>
        </div>

        {/* Live Return Load Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          
          <div className="p-5 rounded-2xl bg-navy-900/90 border border-emerald-500/40 space-y-4 shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 uppercase bg-emerald-950/60 px-2 py-0.5 rounded">
                Verified Backhaul
              </span>
              <span className="text-slate-400">Pickup: 6 km away</span>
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
                onClick={() => handleClaimReturnLoad('ret-1', 'Dibrugarh → Guwahati', '₹17,500')}
                disabled={claimedReturnId === 'ret-1'}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  claimedReturnId === 'ret-1'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-navy-950 shadow-md shadow-emerald-500/20'
                }`}
              >
                {claimedReturnId === 'ret-1' ? 'CLAIMED ✓' : 'ACCEPT LOAD'}
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-navy-900/90 border border-emerald-500/40 space-y-4 shadow-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 uppercase bg-emerald-950/60 px-2 py-0.5 rounded">
                Short Backhaul
              </span>
              <span className="text-slate-400">Pickup: 4 km away</span>
            </div>
            <div>
              <div className="text-xl font-black text-white flex items-center gap-2">
                <span>Dibrugarh</span>
                <span className="text-emerald-400">→</span>
                <span>Jorhat</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">Eicher 17 Feet • FMCG Packed Goods</div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-navy-800">
              <div className="text-2xl font-black text-emerald-400">
                ₹11,000
              </div>
              <button
                onClick={() => handleClaimReturnLoad('ret-2', 'Dibrugarh → Jorhat', '₹11,000')}
                disabled={claimedReturnId === 'ret-2'}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
                  claimedReturnId === 'ret-2'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-navy-800 hover:bg-navy-700 text-white border border-navy-700'
                }`}
              >
                {claimedReturnId === 'ret-2' ? 'CLAIMED ✓' : 'VIEW LOAD'}
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* DASHBOARD TABS NAVIGATION */}
      <div className="space-y-6">
        <div className="flex border-b border-slate-200 dark:border-navy-800 gap-4 sm:gap-8">
          <button
            onClick={() => setActiveTab('loads')}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === 'loads'
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Smart Matching Loads ({displayedMatchingLoads.length})</span>
            {activeTab === 'loads' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('trips')}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === 'trips'
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>My Active Trips ({activeTrips.length})</span>
            {activeTab === 'trips' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`pb-3 text-sm font-bold transition-all relative ${
              activeTab === 'earnings'
                ? 'text-brand-600 dark:text-brand-400'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>Earnings & History (₹{totalEarnings.toLocaleString()})</span>
            {activeTab === 'earnings' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-500 rounded-full" />
            )}
          </button>
        </div>

        {/* SECTION 6: SMART LOAD MATCHING CARDS */}
        {activeTab === 'loads' && (
          <div className="space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Showing verified loads matching your route from <strong>{currentLocation}</strong> to <strong>{destination}</strong>.
            </div>

            {displayedMatchingLoads.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-3xl space-y-2">
                <TruckIcon className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="font-bold text-slate-800 dark:text-white text-base">No matching loads available right now</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No open cargo requests were found along {currentLocation.split(',')[0]} ➔ {destination.split(',')[0]}. New loads are posted continuously throughout Assam.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {displayedMatchingLoads.map((load) => (
                <div
                  key={load.id}
                  className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm hover:border-brand-500/50 hover:shadow-xl transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    
                    {/* Header Route & Price */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                          <span>{load.originCity.split(',')[0]}</span>
                          <span className="text-brand-500">➔</span>
                          <span>{load.destinationCity.split(',')[0]}</span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {load.originCity} to {load.destinationCity}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-black text-brand-600 dark:text-brand-400">
                          ₹{load.budgetMax.toLocaleString()}
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Customer Budget</span>
                      </div>
                    </div>

                    {/* Truck & Distance details */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <span className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 font-bold">
                        {load.requiredTruckType}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold">
                        Pickup: 8 km away
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold">
                        Timing: {load.pickupDate}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
                        Weight: {(load.weightKg / 1000).toFixed(1)}T
                      </span>
                    </div>

                    {/* Explanation why it matches in simple language */}
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-navy-950 text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-navy-800/80">
                      <strong>Why this matches:</strong> Matches your planned route along the Assam corridor and fits your payload capacity. Verified customer {load.customerName}.
                    </div>

                  </div>

                  {/* 3 Buttons per requirement: [ ACCEPT PRICE ] [ SEND MY PRICE ] [ VIEW DETAILS ] */}
                  <div className="pt-3 border-t border-slate-100 dark:border-navy-800 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleAcceptPrice(load)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-500/20 transition-all text-center"
                    >
                      ACCEPT PRICE
                    </button>

                    <button
                      onClick={() => setSelectedLoadForOffer(load)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-navy-800 hover:bg-slate-200 dark:hover:bg-navy-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all text-center"
                    >
                      SEND MY PRICE
                    </button>

                    <button
                      onClick={() => setSelectedLoadForDetails(load)}
                      className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-navy-700 hover:bg-slate-50 dark:hover:bg-navy-800 text-slate-600 dark:text-slate-300 font-bold text-xs transition-all"
                    >
                      VIEW DETAILS
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

        {/* ACTIVE TRIPS TAB */}
        {activeTab === 'trips' && (
          <div className="space-y-4">
            {activeTrips.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-navy-900 rounded-3xl border border-slate-200 dark:border-navy-800 space-y-3">
                <TruckIcon className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="font-bold text-lg text-slate-800 dark:text-white">No In-Transit Trips Right Now</h3>
                <p className="text-xs text-slate-500">
                  Accept a matching load above to dispatch your truck and track milestone progress.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeTrips.map((b) => (
                  <div
                    key={b.id}
                    className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-brand-500/10 text-brand-600 dark:text-brand-400">
                          {b.bookingRef}
                        </span>
                        <span className="text-xs text-emerald-600 font-bold">Status: {b.status.toUpperCase()}</span>
                      </div>
                      <h4 className="text-lg font-black text-slate-900 dark:text-white">
                        {b.originCity} ➔ {b.destinationCity}
                      </h4>
                      <p className="text-xs text-slate-500">
                        Shipper: {b.customerName} • Cargo: {b.cargoCategory} ({b.weightKg} kg)
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-xl font-black text-brand-500">₹{b.finalPrice.toLocaleString()}</div>
                        <span className="text-[10px] text-slate-400">Guaranteed Fare</span>
                      </div>
                      <button
                        onClick={() => setSelectedBookingForTracking(b)}
                        className="px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs"
                      >
                        Update Milestones
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EARNINGS TAB */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase">Total Lifetime Revenue</span>
                <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  ₹{totalEarnings.toLocaleString()}
                </div>
              </div>
              <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase">Completed Deliveries</span>
                <div className="text-3xl font-black text-slate-900 dark:text-white">
                  {completedTrips.length} Trips
                </div>
              </div>
              <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-1">
                <span className="text-xs text-slate-400 font-bold uppercase">Empty Return Miles Saved</span>
                <div className="text-3xl font-black text-cyan-600 dark:text-cyan-400">
                  1,840 km
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 space-y-4">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">Trip History & POD Receipts</h4>
              {myBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 flex items-center justify-between text-xs"
                >
                  <div>
                    <strong className="text-slate-800 dark:text-slate-200">{b.originCity} ➔ {b.destinationCity}</strong>
                    <div className="text-slate-400">{b.pickupDate} • Ref: {b.bookingRef}</div>
                  </div>
                  <div className="text-right">
                    <strong className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                      ₹{b.finalPrice.toLocaleString()}
                    </strong>
                    <div className="text-[10px] text-slate-400">Paid to Account</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* VIEW LOAD DETAILS MODAL */}
      {selectedLoadForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-navy-800 pb-3">
              <div>
                <span className="text-[10px] uppercase font-black text-brand-500">Load Details</span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {selectedLoadForDetails.originCity} ➔ {selectedLoadForDetails.destinationCity}
                </h3>
              </div>
              <button
                onClick={() => setSelectedLoadForDetails(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 space-y-1">
                <span className="text-slate-400">Shipper / Business:</span>
                <div className="font-bold text-slate-800 dark:text-slate-200">
                  {selectedLoadForDetails.customerName} ({selectedLoadForDetails.customerPhone})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950">
                  <span className="text-slate-400">Cargo Type:</span>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{selectedLoadForDetails.cargoCategory}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950">
                  <span className="text-slate-400">Total Weight:</span>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{selectedLoadForDetails.weightKg} kg</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 space-y-1">
                <span className="text-slate-400">Goods Description:</span>
                <p className="text-slate-700 dark:text-slate-300 font-medium">
                  {selectedLoadForDetails.goodsDescription}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 space-y-1">
                <span className="text-slate-400">Exact Pickup Address:</span>
                <div className="font-bold text-slate-800 dark:text-slate-200">{selectedLoadForDetails.originAddress}</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950 space-y-1">
                <span className="text-slate-400">Delivery Address:</span>
                <div className="font-bold text-slate-800 dark:text-slate-200">{selectedLoadForDetails.destinationAddress}</div>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => {
                  const l = selectedLoadForDetails;
                  setSelectedLoadForDetails(null);
                  setSelectedLoadForOffer(l);
                }}
                className="flex-1 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs"
              >
                Send My Custom Price
              </button>
              <button
                onClick={() => {
                  handleAcceptPrice(selectedLoadForDetails);
                  setSelectedLoadForDetails(null);
                }}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Accept ₹{selectedLoadForDetails.budgetMax.toLocaleString()}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Driver Offer Modal */}
      {selectedLoadForOffer && (
        <DriverOfferModal
          load={selectedLoadForOffer}
          onClose={() => setSelectedLoadForOffer(null)}
        />
      )}

      {/* Tracking Milestone Modal */}
      {selectedBookingForTracking && (
        <TrackingMilestoneModal
          booking={selectedBookingForTracking}
          onClose={() => setSelectedBookingForTracking(null)}
        />
      )}

    </div>
  );
};
