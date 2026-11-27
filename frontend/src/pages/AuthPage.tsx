import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { UserRole } from '../types';
import { 
  Truck, 
  Lock, 
  Mail, 
  Phone, 
  Building, 
  CheckCircle2, 
  XCircle,
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles,
  Zap,
  HelpCircle,
  Loader2,
  X
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register, loginAsDemo, resetPassword } = useAuth();
  const { addToast } = useData();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL query params
  const initialTab = searchParams.get('tab') === 'register' ? 'register' : 'login';
  const initialRole = (searchParams.get('role') as UserRole) || 'customer';

  const [mode, setMode] = useState<'login' | 'register'>(initialTab);
  const [role, setRole] = useState<UserRole>(initialRole);

  // Form Fields - Login
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Form Fields - Register
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPhone, setResetPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const redirectUrl = searchParams.get('redirect');

  const getTarget = (userRole: UserRole) => {
    if (redirectUrl) return redirectUrl;
    if (userRole === 'driver') return '/driver-dashboard';
    if (userRole === 'admin') return '/admin-dashboard';
    return '/customer-dashboard';
  };

  // Validation Helpers
  const isEmailValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
  const isPhoneValid = (p: string) => {
    const digits = p.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  };
  const hasMinLength = registerPassword.length >= 8;
  const hasLetterAndNumber = /[a-zA-Z]/.test(registerPassword) && /[0-9]/.test(registerPassword);
  const passwordsMatch = registerPassword.length > 0 && registerPassword === confirmPassword;
  const isRegisterFormValid = 
    name.trim().length > 1 &&
    isEmailValid(email) &&
    isPhoneValid(phone) &&
    hasMinLength &&
    hasLetterAndNumber &&
    passwordsMatch &&
    agreeTerms;

  // Handle Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim() || !loginPassword) {
      addToast({
        type: 'warning',
        title: 'Missing Credentials',
        message: 'Please enter both your email/phone and password.',
      });
      return;
    }

    setIsLoggingIn(true);
    const result = await login(loginIdentifier.trim(), role, loginPassword);
    setIsLoggingIn(false);

    if (result.success) {
      addToast({
        type: 'success',
        title: 'Welcome Back!',
        message: result.message || `Signed in successfully as ${role.toUpperCase()}.`,
      });
      navigate(getTarget(role));
    } else {
      addToast({
        type: 'error',
        title: 'Sign In Failed',
        message: result.message || 'Invalid credentials. Please verify and try again.',
      });
    }
  };

  // Handle Register Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      addToast({ type: 'warning', title: 'Full Name Required', message: 'Please enter your full name.' });
      return;
    }
    if (!isEmailValid(email)) {
      addToast({ type: 'warning', title: 'Invalid Email', message: 'Please enter a valid email address (e.g. name@company.com).' });
      return;
    }
    if (!isPhoneValid(phone)) {
      addToast({ type: 'warning', title: 'Invalid Phone Number', message: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!hasMinLength || !hasLetterAndNumber) {
      addToast({
        type: 'warning',
        title: 'Weak Password',
        message: 'Password must be at least 8 characters long and contain both letters and numbers.',
      });
      return;
    }
    if (registerPassword !== confirmPassword) {
      addToast({
        type: 'warning',
        title: 'Passwords Do Not Match',
        message: 'Please ensure Password and Confirm Password match exactly.',
      });
      return;
    }
    if (!agreeTerms) {
      addToast({
        type: 'warning',
        title: 'Terms of Service',
        message: 'Please accept the SuperFast Terms of Service to register.',
      });
      return;
    }

    setIsRegistering(true);
    const result = await register({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      role,
      phone: phone.trim(),
      password: registerPassword,
      companyName: companyName.trim(),
    });
    setIsRegistering(false);

    if (result.success) {
      addToast({
        type: 'success',
        title: 'Account Created Successfully!',
        message: `Welcome to SuperFast! Your ${role === 'driver' ? 'Driver Partner' : 'Shipper'} account is active.`,
      });
      navigate(getTarget(role));
    } else {
      addToast({
        type: 'error',
        title: 'Registration Error',
        message: result.message || 'Could not complete registration. Please try again.',
      });
    }
  };

  // Handle Password Reset Submit
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid(resetEmail)) {
      addToast({ type: 'warning', title: 'Invalid Email', message: 'Please enter your registered email address.' });
      return;
    }
    if (!isPhoneValid(resetPhone)) {
      addToast({ type: 'warning', title: 'Invalid Phone', message: 'Please enter your registered 10-digit phone number.' });
      return;
    }
    if (newPassword.length < 8 || !(/[a-zA-Z]/.test(newPassword) && /[0-9]/.test(newPassword))) {
      addToast({ type: 'warning', title: 'Weak Password', message: 'New password must have at least 8 characters with letters & numbers.' });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      addToast({ type: 'warning', title: 'Mismatch', message: 'New passwords do not match.' });
      return;
    }

    setIsResetting(true);
    const result = await resetPassword({
      email: resetEmail.trim(),
      phone: resetPhone.trim(),
      newPassword,
    });
    setIsResetting(false);

    if (result.success) {
      addToast({
        type: 'success',
        title: 'Password Updated!',
        message: result.message || 'Your password was reset. You can now sign in.',
      });
      setShowForgotModal(false);
      setMode('login');
      setLoginIdentifier(resetEmail);
      setLoginPassword('');
    } else {
      addToast({
        type: 'error',
        title: 'Reset Failed',
        message: result.message || 'Could not verify your account details. Please check your email and phone.',
      });
    }
  };

  const handleDemoLogin = (demoRole: UserRole) => {
    loginAsDemo(demoRole);
    addToast({
      type: 'info',
      title: 'Instant Demo Access',
      message: `Switched session to ${demoRole.toUpperCase()} demo account.`,
    });
    navigate(getTarget(demoRole));
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-xl w-full space-y-6">
        
        {/* Top Quick Demo Access Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 text-white border border-navy-700 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              1-Click Instant Demo Evaluation
            </span>
            <span className="text-[10px] text-slate-400">Zero typing needed</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('customer')}
              className="px-2.5 py-2 rounded-xl bg-navy-950 hover:bg-brand-500 text-white text-xs font-bold border border-navy-700 transition-all text-center"
            >
              Shipper / Customer
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('driver')}
              className="px-2.5 py-2 rounded-xl bg-navy-950 hover:bg-brand-500 text-white text-xs font-bold border border-navy-700 transition-all text-center"
            >
              Truck Driver / Fleet
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('admin')}
              className="px-2.5 py-2 rounded-xl bg-navy-950 hover:bg-brand-500 text-white text-xs font-bold border border-navy-700 transition-all text-center"
            >
              Logistics Admin
            </button>
          </div>
        </div>

        {/* Card Container */}
        <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          
          {/* Brand Header */}
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center mx-auto shadow-md">
              <Truck className="w-6 h-6 transform -scale-x-100" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white pt-2">
              {mode === 'login' ? 'Sign In to SuperFast' : 'Create SuperFast Account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {mode === 'login' 
                ? 'Enter your registered credentials to access your dispatch dashboard.' 
                : 'Register as an Indian shipper or fleet owner with password security.'}
            </p>
          </div>

          {/* Role Selector Pill */}
          <div className="p-1 rounded-2xl bg-slate-100 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 grid grid-cols-2">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                role === 'customer'
                  ? 'bg-white dark:bg-navy-900 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Shipper / Cargo Owner
            </button>
            <button
              type="button"
              onClick={() => setRole('driver')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                role === 'driver'
                  ? 'bg-white dark:bg-navy-900 text-brand-600 dark:text-brand-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Truck Driver / Fleet
            </button>
          </div>

          {/* Mode Switch (Login vs Register) */}
          <div className="flex justify-center gap-6 border-b border-slate-100 dark:border-navy-800 pb-3 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`pb-1 transition-all ${
                mode === 'login' ? 'border-b-2 border-brand-500 text-brand-500' : 'text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`pb-1 transition-all ${
                mode === 'register' ? 'border-b-2 border-brand-500 text-brand-500' : 'text-slate-400'
              }`}
            >
              Register New Account
            </button>
          </div>

          {/* LOGIN FORM */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address or Phone Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. priyanka.barua@brahmaputrademo.in or +91 94351 88990"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] text-brand-500 hover:underline font-semibold"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your account password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title={showLoginPassword ? 'Hide password' : 'Show password'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In as {role === 'driver' ? 'Driver Partner' : 'Shipper'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* REGISTRATION FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bikash Saikia"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98540 12345"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Company / Organization Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <Building className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Brahmaputra Logistics & Tea Traders"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Password Fields with Spacing and Eye Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      placeholder="Min. 8 characters"
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      className="w-full pl-8 pr-9 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      title={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-8 pr-9 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      title={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Password Requirements Checklist */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-navy-950/70 border border-slate-200 dark:border-navy-800 text-[11px] space-y-1.5">
                <div className="font-semibold text-slate-600 dark:text-slate-400">
                  Password Requirements:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                  <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400'}`}>
                    {hasMinLength ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-navy-700 inline-block" />}
                    <span>At least 8 characters</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasLetterAndNumber ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400'}`}>
                    {hasLetterAndNumber ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-navy-700 inline-block" />}
                    <span>Letters & numbers</span>
                  </div>
                  <div className={`flex items-center gap-1.5 ${passwordsMatch ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-400'}`}>
                    {passwordsMatch ? <CheckCircle2 className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-navy-700 inline-block" />}
                    <span>Passwords match</span>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 text-brand-500 rounded border-slate-300 focus:ring-brand-500"
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  I agree to SuperFast Transport Terms of Service, Privacy Policy, and Carrier/Shipper Code of Conduct.
                </span>
              </label>

              <button
                type="submit"
                disabled={isRegistering || !isRegisterFormValid}
                className="w-full py-3 rounded-xl text-xs sm:text-sm font-bold bg-brand-500 hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed text-white shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Registration</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

        </div>

      </div>

      {/* FORGOT PASSWORD MODAL */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-navy-700 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-navy-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Reset Account Password
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Verify your identity and update your password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Registered Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98540 12345"
                  value={resetPhone}
                  onChange={(e) => setResetPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  New Password (min. 8 characters, letters & numbers)
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-3 pr-9 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              {/* 24/7 Operations Desk Note */}
              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
                <p className="font-bold text-brand-600 dark:text-brand-400 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Assam Operations Helpline
                </p>
                <p>
                  Need manual assistance? Call <strong>+91 98540 12345</strong> or email <strong>support@superfast.in</strong>.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-navy-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-navy-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="flex-1 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-xs font-bold text-white shadow-md flex items-center justify-center gap-1.5 disabled:opacity-60"
                >
                  {isResetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Reset Password</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
