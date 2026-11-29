import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { POPULAR_CITIES, INDIAN_TRUCK_METADATA } from '../data/mockData';
import { IndianTruckMeta } from '../types';
import { 
  MapPin, 
  Truck, 
  Calendar, 
  Weight, 
  Box, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  Navigation,
  Sparkles,
  Phone,
  Clock,
  ShieldCheck,
  Check
} from 'lucide-react';

const GOODS_TYPES = [
  'General Merchandise',
  'Agricultural Produce / Tea Sacks',
  'FMCG / Packaged Food',
  'Construction & Building Materials',
  'Furniture & Household Goods',
  'Electronics & Electrical Appliances',
  'Industrial Machinery & Steel Parts',
  'Hardware & Plywood'
];

export const CustomerBookingPage: React.FC = () => {
  const { trucks, createLoadRequest, bookTruckDirectly, addToast } = useData();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Step state: 1 to 6
  const [step, setStep] = useState<number>(1);

  // Form Fields
  const [pickupCity, setPickupCity] = useState(searchParams.get('pickup') || 'Guwahati, Assam');
  const [pickupAddress, setPickupAddress] = useState('');
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  const [destCity, setDestCity] = useState(searchParams.get('destination') || 'Dibrugarh, Assam');
  const [destAddress, setDestAddress] = useState('');

  const [goodsType, setGoodsType] = useState(GOODS_TYPES[0]);
  const [weightKg, setWeightKg] = useState<number>(3000);
  const [description, setDescription] = useState('');

  const preselectedTruckType = searchParams.get('truckType');
  const [selectedTruckCategory, setSelectedTruckCategory] = useState<IndianTruckMeta>(
    INDIAN_TRUCK_METADATA.find(t => t.name === preselectedTruckType) || INDIAN_TRUCK_METADATA[3] // default Tata 407
  );

  const [pickupDate, setPickupDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.name);
      if (!customerPhone) setCustomerPhone(user.phone);
    }
  }, [user]);

  // Handle current location
  const handleGetCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setUseCurrentLocation(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPickupAddress(`Current GPS Location (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`);
          addToast({
            type: 'success',
            title: 'Location Detected',
            message: 'Your current location has been set for pickup.',
          });
        },
        () => {
          setPickupAddress('Guwahati Central Cargo Terminus (GPS Default)');
          addToast({
            type: 'info',
            title: 'Using Regional Center',
            message: 'GPS permission not granted, defaulting to regional city hub.',
          });
        }
      );
    }
  };

  // Pricing calculation
  const distanceKm = 440; // Sample Guwahati - Dibrugarh
  const estimatedPrice = Math.round(selectedTruckCategory.basePrice + distanceKm * selectedTruckCategory.baseRatePerKm);

  // Available real trucks matching this route or category
  const matchingTrucks = trucks.filter(t => t.isAvailable);

  const handleCompleteBooking = async (truckIdToBook?: string) => {
    setIsSubmitting(true);

    try {
      if (truckIdToBook) {
        // Direct booking
        await bookTruckDirectly(truckIdToBook, {
          originCity: pickupCity,
          originAddress: pickupAddress || `${pickupCity} Main Cargo Gate`,
          destinationCity: destCity,
          destinationAddress: destAddress || `${destCity} Central Delivery Yard`,
          cargoCategory: goodsType as any,
          weightKg,
          pickupDate,
          estimatedDeliveryDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          customerNotes: description,
          customerId: user?.id || 'usr-cust-1',
          customerName: customerName || user?.name || 'Shipper',
          customerPhone: customerPhone || user?.phone || '+91 98540 12345',
        });
      } else {
        // Post load request
        await createLoadRequest({
          customerId: user?.id || 'usr-guest',
          customerName: customerName || user?.name || 'Shipper',
          customerPhone: customerPhone || user?.phone || '+91 98540 12345',
          customerEmail: user?.email || 'shipper@superfast.in',
          originCity: pickupCity,
          originAddress: pickupAddress || `${pickupCity} Cargo Hub`,
          destinationCity: destCity,
          destinationAddress: destAddress || `${destCity} Transport Hub`,
          pickupDate,
          cargoCategory: goodsType as any,
          goodsDescription: description || `${goodsType} (${weightKg} kg)`,
          weightKg,
          volumeM3: 20,
          requiredTruckType: selectedTruckCategory.name as any,
          budgetMax: estimatedPrice,
          specialRequirements: ['Weatherproof Tarpaulin', 'Verified Driver'],
          isUrgent: false,
        });
      }

      setBookingSuccess(true);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Booking Error',
        message: err.message || 'Could not communicate with backend',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-8 sm:py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
          <Truck className="w-3.5 h-3.5" />
          <span>Simple Customer Booking</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Book a Truck for Your Goods
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Complete the simple 6-step form to match with the best commercial truck in Assam.
        </p>
      </div>

      {/* STEP INDICATOR WIZARD */}
      <div className="bg-white dark:bg-navy-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-navy-800 shadow-sm">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 overflow-x-auto pb-2 sm:pb-0 gap-2">
          
          {[
            { n: 1, label: 'Pickup' },
            { n: 2, label: 'Destination' },
            { n: 3, label: 'Goods' },
            { n: 4, label: 'Choose Truck' },
            { n: 5, label: 'Date' },
            { n: 6, label: 'Confirm' },
          ].map((s) => (
            <button
              key={s.n}
              onClick={() => s.n < step && setStep(s.n)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl shrink-0 transition-all ${
                step === s.n
                  ? 'bg-brand-500 text-white font-extrabold shadow-sm'
                  : step > s.n
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold'
                  : 'text-slate-400'
              }`}
            >
              <span>{step > s.n ? '✓' : s.n}.</span>
              <span>{s.label}</span>
            </button>
          ))}

        </div>
      </div>

      {/* SUCCESS SCREEN */}
      {bookingSuccess ? (
        <div className="bg-white dark:bg-navy-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-navy-800 shadow-xl text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              Truck Reserved Successfully!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
              Your pickup from <strong>{pickupCity}</strong> to <strong>{destCity}</strong> is scheduled for <strong>{pickupDate}</strong>.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 max-w-md mx-auto text-left text-xs space-y-2">
            <div className="flex justify-between py-1 border-b border-slate-100 dark:border-navy-900">
              <span className="text-slate-400">Selected Truck:</span>
              <strong className="text-slate-800 dark:text-slate-200">{selectedTruckCategory.name}</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100 dark:border-navy-900">
              <span className="text-slate-400">Cargo Type:</span>
              <strong className="text-slate-800 dark:text-slate-200">{goodsType} ({weightKg} kg)</strong>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Estimated Fare:</span>
              <strong className="text-brand-600 dark:text-brand-400 text-sm font-black">₹{estimatedPrice.toLocaleString()}</strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/customer-dashboard"
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md"
            >
              Go to My Customer Dashboard
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto px-8 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-50"
            >
              Return to Home
            </Link>
          </div>
        </div>
      ) : (
        /* STEP FORM CARD */
        <div className="bg-white dark:bg-navy-900 rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-navy-800 shadow-xl space-y-8">
          
          {/* STEP 1: PICKUP */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 1 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Where should we pick up your goods?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your town in Assam or use your current location.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Pickup Town / City
                  </label>
                  <select
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Specific Pickup Address or Landmark
                  </label>
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="e.g. Near Beltola Bazar, Warehouse Gate 2, or Industrial Yard"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleGetCurrentLocation}
                  className="inline-flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/40 px-3.5 py-2 rounded-xl hover:bg-brand-100 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Use My Current Location (GPS)</span>
                </button>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Continue to Destination</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DESTINATION */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 2 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Where should your goods go?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select destination town in Assam.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Destination Town / City
                  </label>
                  <select
                    value={destCity}
                    onChange={(e) => setDestCity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {POPULAR_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Delivery Address / Unloading Depot
                  </label>
                  <input
                    type="text"
                    value={destAddress}
                    onChange={(e) => setDestAddress(e.target.value)}
                    placeholder="e.g. Mankatta Road Warehousing Park, Dibrugarh"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-medium text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Continue to Goods Details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: GOODS */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 3 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  What goods are you transporting?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Provide goods type and approximate weight so we can suggest the right truck.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Category of Goods
                  </label>
                  <select
                    value={goodsType}
                    onChange={(e) => setGoodsType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    {GOODS_TYPES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Approximate Weight (in Kilograms)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={100}
                      max={45000}
                      step={100}
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <span className="text-xs font-bold text-slate-500 shrink-0">
                      (~{(weightKg / 1000).toFixed(1)} Tons)
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Optional Description / Special Handling Notes
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. 50 Tea chests, requires dry tarpaulin cover, fragile handling"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Choose Your Truck</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CHOOSE TRUCK */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 4 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Choose the Suitable Indian Truck
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select vehicle category based on payload capacity and suitable goods.
                </p>
              </div>

              {/* Truck Selector Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[460px] overflow-y-auto pr-1">
                {INDIAN_TRUCK_METADATA.map((t) => {
                  const isSelected = selectedTruckCategory.id === t.id;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTruckCategory(t)}
                      className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex gap-3.5 relative ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50/40 dark:bg-brand-950/40 shadow-md'
                          : 'border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-950 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={t.image}
                        alt={t.name}
                        className="w-24 h-24 rounded-xl object-cover shrink-0 bg-slate-900"
                      />
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-sm text-slate-900 dark:text-white truncate">
                            {t.name}
                          </h4>
                          {isSelected && (
                            <span className="w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                        <span className="inline-block text-[10px] font-black uppercase tracking-wider text-brand-600 dark:text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                          Capacity: {t.capacityText}
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {t.suitableGoods}
                        </p>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 pt-1">
                          Base Rate: ₹{t.baseRatePerKm}/km
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Select Date</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: DATE */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 5 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  When do you need the truck?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select your expected loading / pickup date.
                </p>
              </div>

              <div className="space-y-4 max-w-md">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      setPickupDate(today);
                    }}
                    className="py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-navy-950"
                  >
                    Today (Urgent)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const tomorrow = new Date();
                      tomorrow.setDate(tomorrow.getDate() + 1);
                      setPickupDate(tomorrow.toISOString().split('T')[0]);
                    }}
                    className="py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-navy-950"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const dayAfter = new Date();
                      dayAfter.setDate(dayAfter.getDate() + 2);
                      setPickupDate(dayAfter.toISOString().split('T')[0]);
                    }}
                    className="py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-navy-950"
                  >
                    In 2 Days
                  </button>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Find Trucks & Confirm</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: FIND TRUCKS & CONFIRM */}
          {step === 6 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Step 6 of 6</span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Confirm Booking & Match with Drivers
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Review your route details and select a direct truck or post for competitive bids.
                </p>
              </div>

              {/* Booking Summary Box */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-navy-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-navy-800 pb-3">
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{pickupCity}</span>
                      <span className="text-brand-500">➔</span>
                      <span>{destCity}</span>
                    </div>
                    <span className="text-xs text-slate-500">Pickup Date: {pickupDate}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Estimated Fare</span>
                    <div className="text-2xl font-black text-brand-600 dark:text-brand-400">
                      ₹{estimatedPrice.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400">Vehicle Type:</span>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{selectedTruckCategory.name}</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Goods:</span>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{goodsType}</div>
                  </div>
                  <div>
                    <span className="text-slate-400">Weight:</span>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{weightKg} kg</div>
                  </div>
                </div>
              </div>

              {/* Customer Contact Details */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">Your Contact Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Name</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Priyobrata Saikia"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98540 XXXXX"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-950 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>

              {/* Available Matching Trucks for Instant Reserve */}
              {matchingTrucks.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Instant Available Trucks on this Route</h4>
                  <div className="space-y-2.5">
                    {matchingTrucks.slice(0, 2).map((t) => (
                      <div
                        key={t.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-950 flex items-center justify-between gap-3 shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={t.image}
                            alt={t.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div>
                            <div className="font-bold text-xs text-slate-900 dark:text-white">{t.name}</div>
                            <div className="text-[11px] text-slate-500">
                              Driver: {t.driverName} • {t.plateNumber}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCompleteBooking(t.id)}
                          disabled={isSubmitting}
                          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-sm transition-all shrink-0"
                        >
                          Book This Truck (₹{estimatedPrice})
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center pt-6 border-t border-slate-200 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="px-6 py-3 rounded-xl border border-slate-300 dark:border-navy-700 text-slate-700 dark:text-slate-300 font-bold text-sm flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCompleteBooking()}
                  disabled={isSubmitting}
                  className="px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-black text-sm shadow-xl shadow-brand-500/25 transition-all flex items-center gap-2"
                >
                  <span>{isSubmitting ? 'Confirming...' : 'Confirm & Request Driver Offers'}</span>
                  <Check className="w-5 h-5" />
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
