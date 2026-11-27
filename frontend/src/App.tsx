import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { TruckListingPage } from './pages/TruckListingPage';
import { CustomerBookingPage } from './pages/CustomerBookingPage';
import { LoadPostingPage } from './pages/LoadPostingPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { DriverDashboard } from './pages/DriverDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public Pages */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/trucks" element={<TruckListingPage />} />
                  <Route path="/auth" element={<AuthPage />} />

                  {/* Protected Booking & Shipper Pages */}
                  <Route 
                    path="/book" 
                    element={
                      <ProtectedRoute>
                        <CustomerBookingPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/post-load" 
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'admin']}>
                        <LoadPostingPage />
                      </ProtectedRoute>
                    } 
                  />
                  <Route 
                    path="/customer-dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['customer', 'admin']}>
                        <CustomerDashboard />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Protected Truck Owner / Driver Pages */}
                  <Route 
                    path="/driver-dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['driver', 'admin']}>
                        <DriverDashboard />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Protected Admin Pages */}
                  <Route 
                    path="/admin-dashboard" 
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    } 
                  />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <ToastContainer />
            </div>
          </BrowserRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
