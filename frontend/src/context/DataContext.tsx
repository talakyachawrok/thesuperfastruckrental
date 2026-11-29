import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Truck, LoadRequest, DriverOffer, Booking, PlatformStats } from '../types';
import { 
  INITIAL_TRUCKS, 
  INITIAL_LOAD_REQUESTS, 
  INITIAL_OFFERS, 
  INITIAL_BOOKINGS, 
  INITIAL_STATS 
} from '../data/mockData';
import { api, API_BASE } from '../services/api';
import confetti from 'canvas-confetti';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface DataContextType {
  trucks: Truck[];
  loads: LoadRequest[];
  offers: DriverOffer[];
  bookings: Booking[];
  stats: PlatformStats;
  toasts: ToastMessage[];
  isDbConnected: boolean;
  dbMessage: string;
  backendUrl: string;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  refreshAllData: () => Promise<void>;
  createLoadRequest: (loadData: Omit<LoadRequest, 'id' | 'createdAt' | 'status' | 'offersCount'>) => Promise<LoadRequest>;
  submitDriverOffer: (offerData: Omit<DriverOffer, 'id' | 'createdAt' | 'status'>) => Promise<DriverOffer | null>;
  acceptOffer: (offerId: string) => Promise<Booking | null>;
  bookTruckDirectly: (truckId: string, bookingDetails: {
    originCity: string;
    originAddress: string;
    destinationCity: string;
    destinationAddress: string;
    cargoCategory: string;
    weightKg: number;
    pickupDate: string;
    estimatedDeliveryDate: string;
    customerNotes?: string;
    customerId?: string;
    customerName?: string;
    customerPhone?: string;
  }) => Promise<Booking | null>;
  updateBookingMilestone: (bookingId: string, nextMilestoneStep: number) => Promise<void>;
  toggleTruckAvailability: (truckId: string) => Promise<void>;
  addNewTruck: (truck: Omit<Truck, 'id' | 'rating' | 'reviewsCount'>) => Promise<Truck | null>;
  resetAllData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [dbMessage, setDbMessage] = useState('Connecting to Render backend...');

  const [trucks, setTrucks] = useState<Truck[]>(() => {
    const saved = localStorage.getItem('superfast_trucks');
    return saved ? JSON.parse(saved) : INITIAL_TRUCKS;
  });

  const [loads, setLoads] = useState<LoadRequest[]>(() => {
    const saved = localStorage.getItem('superfast_loads');
    return saved ? JSON.parse(saved) : INITIAL_LOAD_REQUESTS;
  });

  const [offers, setOffers] = useState<DriverOffer[]>(() => {
    const saved = localStorage.getItem('superfast_offers');
    return saved ? JSON.parse(saved) : INITIAL_OFFERS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('superfast_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [stats, setStats] = useState<PlatformStats>(() => {
    const saved = localStorage.getItem('superfast_stats');
    return saved ? JSON.parse(saved) : INITIAL_STATS;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    setToasts(prev => [...prev, { ...toast, id }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#FF6500', '#1E3E62', '#10B981', '#F59E0B']
      });
    } catch {
      // Ignore if confetti not supported
    }
  };

  // Sync state with Render backend
  const refreshAllData = useCallback(async () => {
    try {
      const [trucksRes, loadsRes, offersRes, bookingsRes, statsRes] = await Promise.allSettled([
        api.getTrucks(),
        api.getLoads(),
        api.getOffers(),
        api.getBookings(),
        api.getAdminStats(),
      ]);

      let anySuccess = false;

      if (trucksRes.status === 'fulfilled' && trucksRes.value?.data?.length) {
        setTrucks(trucksRes.value.data);
        localStorage.setItem('superfast_trucks', JSON.stringify(trucksRes.value.data));
        anySuccess = true;
      }

      if (loadsRes.status === 'fulfilled' && loadsRes.value?.data?.length) {
        setLoads(loadsRes.value.data);
        localStorage.setItem('superfast_loads', JSON.stringify(loadsRes.value.data));
        anySuccess = true;
      }

      if (offersRes.status === 'fulfilled' && offersRes.value?.data?.length) {
        setOffers(offersRes.value.data);
        localStorage.setItem('superfast_offers', JSON.stringify(offersRes.value.data));
        anySuccess = true;
      }

      if (bookingsRes.status === 'fulfilled' && bookingsRes.value?.data?.length) {
        setBookings(bookingsRes.value.data);
        localStorage.setItem('superfast_bookings', JSON.stringify(bookingsRes.value.data));
        anySuccess = true;
      }

      if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
        setStats(statsRes.value.data);
        localStorage.setItem('superfast_stats', JSON.stringify(statsRes.value.data));
        anySuccess = true;
      }

      if (anySuccess) {
        setIsDbConnected(true);
        setDbMessage('Connected to Render backend');
      }
    } catch (err: any) {
      console.warn('[DataContext] Background sync note:', err.message);
    }
  }, []);

  // Initial Sync on component mount
  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Persist local state changes
  useEffect(() => {
    localStorage.setItem('superfast_trucks', JSON.stringify(trucks));
  }, [trucks]);

  useEffect(() => {
    localStorage.setItem('superfast_loads', JSON.stringify(loads));
  }, [loads]);

  useEffect(() => {
    localStorage.setItem('superfast_offers', JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem('superfast_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('superfast_stats', JSON.stringify(stats));
  }, [stats]);

  // CREATE LOAD REQUEST
  const createLoadRequest = async (
    loadData: Omit<LoadRequest, 'id' | 'createdAt' | 'status' | 'offersCount'>
  ): Promise<LoadRequest> => {
    try {
      const res = await api.createLoad(loadData);
      const createdLoad = res.data;

      setLoads(prev => [createdLoad, ...prev]);

      addToast({
        type: 'success',
        title: 'Cargo Load Posted!',
        message: `Your cargo from ${createdLoad.originCity} to ${createdLoad.destinationCity} is now broadcasted on SuperFast.`,
      });
      triggerConfetti();

      return createdLoad;
    } catch (err: any) {
      console.warn('[CreateLoad Error]', err.message);
      // Create local fallback if backend unreachable
      const fallbackLoad: LoadRequest = {
        ...loadData,
        id: `load-${Date.now().toString().slice(-4)}`,
        status: 'open',
        offersCount: 0,
        createdAt: new Date().toISOString(),
      };
      setLoads(prev => [fallbackLoad, ...prev]);
      addToast({
        type: 'info',
        title: 'Load Saved Locally',
        message: 'Saved to your dashboard. Backend synchronization queued.',
      });
      return fallbackLoad;
    }
  };

  // SUBMIT DRIVER OFFER
  const submitDriverOffer = async (
    offerData: Omit<DriverOffer, 'id' | 'createdAt' | 'status'>
  ): Promise<DriverOffer | null> => {
    try {
      const res = await api.submitOffer(offerData);
      const newOffer = res.data;

      setOffers(prev => [newOffer, ...prev]);

      setLoads(prev => prev.map(l => {
        if (l.id === offerData.loadRequestId) {
          return {
            ...l,
            offersCount: (l.offersCount || 0) + 1,
            status: 'bids_received',
          };
        }
        return l;
      }));

      addToast({
        type: 'success',
        title: 'Bid Submitted to Shipper!',
        message: `Your quote of ₹${offerData.offeredPrice.toLocaleString()} has been sent to the cargo owner.`,
      });

      return newOffer;
    } catch (err: any) {
      console.warn('[SubmitOffer Error]', err.message);
      const fallbackOffer: DriverOffer = {
        ...offerData,
        id: `off-${Date.now().toString().slice(-4)}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setOffers(prev => [fallbackOffer, ...prev]);
      return fallbackOffer;
    }
  };

  // ACCEPT DRIVER OFFER
  const acceptOffer = async (offerId: string): Promise<Booking | null> => {
    try {
      const res = await api.acceptOffer(offerId);
      const { offer: updatedOffer, booking: createdBooking } = res.data;

      setOffers(prev => prev.map(o => (o.id === offerId ? updatedOffer : o)));
      setLoads(prev => prev.map(l => (l.id === updatedOffer.loadRequestId ? { ...l, status: 'booked' } : l)));
      if (createdBooking) {
        setBookings(prev => [createdBooking, ...prev]);
      }

      addToast({
        type: 'success',
        title: 'Offer Accepted & Booking Created!',
        message: `Trip confirmed with driver ${updatedOffer.driverName}. Booking ID: ${createdBooking?.bookingRef || offerId}`,
      });
      triggerConfetti();

      return createdBooking;
    } catch (err: any) {
      console.warn('[AcceptOffer Error]', err.message);
      addToast({
        type: 'error',
        title: 'Could Not Accept Offer',
        message: err.message || 'Error communicating with backend',
      });
      return null;
    }
  };

  // BOOK TRUCK DIRECTLY
  const bookTruckDirectly = async (
    truckId: string,
    details: {
      originCity: string;
      originAddress: string;
      destinationCity: string;
      destinationAddress: string;
      cargoCategory: string;
      weightKg: number;
      pickupDate: string;
      estimatedDeliveryDate: string;
      customerNotes?: string;
      customerId?: string;
      customerName?: string;
      customerPhone?: string;
    }
  ): Promise<Booking | null> => {
    try {
      const res = await api.createDirectBooking(truckId, details);
      const createdBooking = res.data;

      setBookings(prev => [createdBooking, ...prev]);

      addToast({
        type: 'success',
        title: 'Direct Reservation Confirmed!',
        message: `Your booking with ${createdBooking.driverName} (${createdBooking.truckName}) has been confirmed! Ref: ${createdBooking.bookingRef}`,
      });
      triggerConfetti();

      return createdBooking;
    } catch (err: any) {
      console.warn('[DirectBooking Error]', err.message);
      const truck = trucks.find(t => t.id === truckId);
      if (!truck) return null;

      const baseDistance = 380;
      const finalPrice = Math.round(truck.fixedBasePrice + baseDistance * truck.ratePerKm);

      const fallbackBooking: Booking = {
        id: `bk-${Date.now().toString().slice(-4)}`,
        bookingRef: `SF-${Math.floor(1000 + Math.random() * 9000)}-AS`,
        loadRequestId: `load-direct-${Date.now().toString().slice(-4)}`,
        customerId: details.customerId || 'usr-cust-1',
        customerName: details.customerName || 'Customer Shipper',
        customerPhone: details.customerPhone || '+91 94351 88990',
        driverId: truck.driverId,
        driverName: truck.driverName,
        driverPhone: truck.driverPhone,
        driverAvatar: truck.driverAvatar,
        truckId: truck.id,
        truckName: truck.name,
        truckType: truck.type,
        plateNumber: truck.plateNumber,
        originCity: details.originCity,
        originAddress: details.originAddress,
        destinationCity: details.destinationCity,
        destinationAddress: details.destinationAddress,
        cargoCategory: details.cargoCategory as any,
        weightKg: details.weightKg,
        finalPrice,
        status: 'confirmed',
        pickupDate: details.pickupDate,
        estimatedDeliveryDate: details.estimatedDeliveryDate,
        currentLocationName: `Dispatched from ${truck.currentLocation}`,
        distanceKm: baseDistance,
        createdAt: new Date().toISOString(),
        isReturnTripDeal: false,
        milestones: [
          {
            step: 1,
            title: 'Direct Reservation Confirmed',
            description: `Secured with ${truck.driverName}. Vehicle reserved exclusively.`,
            timestamp: 'Just now',
            completed: true,
            current: true,
          },
          {
            step: 2,
            title: 'Pre-trip Inspection & Dispatch',
            description: `Vehicle en route to pickup address in ${details.originCity}.`,
            timestamp: 'Scheduled',
            completed: false,
          },
          {
            step: 3,
            title: 'In Transit',
            description: 'Safe transport with live telematic speed and route telemetry.',
            timestamp: 'Upcoming',
            completed: false,
          },
          {
            step: 4,
            title: 'Out for Delivery',
            description: `Arrival expected in ${details.destinationCity}.`,
            timestamp: 'Upcoming',
            completed: false,
          },
          {
            step: 5,
            title: 'Delivered & Completed',
            description: 'POD verified by recipient.',
            timestamp: 'Pending Delivery',
            completed: false,
          }
        ],
        driverNotes: details.customerNotes || '',
      };

      setBookings(prev => [fallbackBooking, ...prev]);
      addToast({
        type: 'info',
        title: 'Booking Saved Locally',
        message: `Booking created on device. Connecting to server in background.`,
      });
      return fallbackBooking;
    }
  };

  // UPDATE MILESTONE
  const updateBookingMilestone = async (bookingId: string, nextMilestoneStep: number) => {
    try {
      const res = await api.updateBookingMilestone(bookingId, nextMilestoneStep);
      const updated = res.data;
      setBookings(prev => prev.map(b => (b.id === bookingId ? updated : b)));
    } catch {
      setBookings(prev => prev.map(booking => {
        if (booking.id !== bookingId) return booking;

        const updatedMilestones = booking.milestones.map(m => {
          if (m.step < nextMilestoneStep) return { ...m, completed: true, current: false };
          if (m.step === nextMilestoneStep) {
            return {
              ...m,
              completed: true,
              current: true,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
          }
          return { ...m, completed: false, current: false };
        });

        let newStatus: Booking['status'] = booking.status;
        if (nextMilestoneStep === 2) newStatus = 'loading';
        if (nextMilestoneStep === 3) newStatus = 'in_transit';
        if (nextMilestoneStep === 4) newStatus = 'out_for_delivery';
        if (nextMilestoneStep >= 5) newStatus = 'delivered';

        return {
          ...booking,
          status: newStatus,
          milestones: updatedMilestones,
        };
      }));
    }

    addToast({
      type: 'info',
      title: 'Milestone Updated',
      message: `Trip progress moved to step ${nextMilestoneStep}.`,
    });
  };

  // TOGGLE TRUCK AVAILABILITY
  const toggleTruckAvailability = async (truckId: string) => {
    try {
      const res = await api.toggleTruckAvailability(truckId);
      const updated = res.data;
      setTrucks(prev => prev.map(t => (t.id === truckId ? updated : t)));
      addToast({
        type: 'info',
        title: 'Availability Updated',
        message: `${updated.name} is now ${updated.isAvailable ? 'AVAILABLE' : 'OFF DUTY'}.`,
      });
    } catch {
      setTrucks(prev => prev.map(t => {
        if (t.id === truckId) {
          const next = !t.isAvailable;
          addToast({
            type: 'info',
            title: 'Availability Updated',
            message: `${t.name} is now ${next ? 'AVAILABLE' : 'OFF DUTY'}.`,
          });
          return { ...t, isAvailable: next };
        }
        return t;
      }));
    }
  };

  // REGISTER NEW TRUCK
  const addNewTruck = async (truckData: Omit<Truck, 'id' | 'rating' | 'reviewsCount'>): Promise<Truck | null> => {
    try {
      const res = await api.createTruck(truckData);
      const newTruck = res.data;
      setTrucks(prev => [newTruck, ...prev]);

      addToast({
        type: 'success',
        title: 'Truck Registered!',
        message: `${newTruck.name} (${newTruck.plateNumber}) added to fleet.`,
      });

      return newTruck;
    } catch (err: any) {
      console.warn('[AddTruck Error]', err.message);
      const fallbackTruck: Truck = {
        ...truckData,
        id: `trk-${Date.now().toString().slice(-4)}`,
        rating: 5.0,
        reviewsCount: 1,
      };
      setTrucks(prev => [fallbackTruck, ...prev]);
      return fallbackTruck;
    }
  };

  const resetAllData = () => {
    localStorage.removeItem('superfast_trucks');
    localStorage.removeItem('superfast_loads');
    localStorage.removeItem('superfast_offers');
    localStorage.removeItem('superfast_bookings');
    localStorage.removeItem('superfast_stats');

    setTrucks(INITIAL_TRUCKS);
    setLoads(INITIAL_LOAD_REQUESTS);
    setOffers(INITIAL_OFFERS);
    setBookings(INITIAL_BOOKINGS);
    setStats(INITIAL_STATS);

    api.resetSeed().catch(() => {});
  };

  return (
    <DataContext.Provider
      value={{
        trucks,
        loads,
        offers,
        bookings,
        stats,
        toasts,
        isDbConnected,
        dbMessage,
        backendUrl: API_BASE,
        addToast,
        removeToast,
        refreshAllData,
        createLoadRequest,
        submitDriverOffer,
        acceptOffer,
        bookTruckDirectly,
        updateBookingMilestone,
        toggleTruckAvailability,
        addNewTruck,
        resetAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
