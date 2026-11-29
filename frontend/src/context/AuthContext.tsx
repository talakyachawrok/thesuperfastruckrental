import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { DEMO_USERS } from '../data/mockData';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  login: (emailOrPhone: string, selectedRole: UserRole, password?: string) => Promise<{ success: boolean; message?: string }>;
  loginAsDemo: (demoRole: UserRole) => void;
  register: (data: {
    name: string;
    email: string;
    role: UserRole;
    phone: string;
    password: string;
    companyName?: string;
    city?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  resetPassword: (data: { email: string; phone: string; newPassword: string }) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('superfast_auth_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const role = user?.role || 'customer';

  // Keep localStorage in sync with user state
  useEffect(() => {
    if (user) {
      localStorage.setItem('superfast_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('superfast_auth_user');
    }
  }, [user]);

  // Verify active JWT token on startup with Render backend
  useEffect(() => {
    const token = localStorage.getItem('superfast_token');
    if (token) {
      api.getMe()
        .then((res) => {
          if (res?.user) {
            setUser(res.user);
          }
        })
        .catch(() => {
          console.warn('[Auth] Stale or expired token detected; clearing session');
          localStorage.removeItem('superfast_token');
          localStorage.removeItem('superfast_auth_user');
          setUser(null);
        });
    }
  }, []);

  const login = async (
    emailOrPhone: string,
    selectedRole: UserRole,
    password?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await api.login(emailOrPhone, selectedRole, password);
      if (res && res.user) {
        setUser(res.user);
        return { success: true, message: 'Signed in successfully' };
      }
      return { success: false, message: 'Could not complete login' };
    } catch (err: any) {
      console.warn('[Auth API] Login error:', err.message);
      return {
        success: false,
        message: err.message || 'Login failed. Please verify your credentials and ensure the backend is available.',
      };
    }
  };

  const loginAsDemo = (demoRole: UserRole) => {
    const demoUser = DEMO_USERS[demoRole];
    setUser(demoUser);
    api.demoLogin(demoRole).catch((err) => {
      console.warn('[Auth API] Demo login sync:', err.message);
    });
  };

  const register = async (data: {
    name: string;
    email: string;
    role: UserRole;
    phone: string;
    password: string;
    companyName?: string;
    city?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await api.register(data);
      if (res && res.user) {
        setUser(res.user);
        return { success: true, message: 'Account registered successfully!' };
      }
      return { success: false, message: 'Registration could not be completed' };
    } catch (err: any) {
      console.warn('[Auth API] Registration error:', err.message);
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const resetPassword = async (data: {
    email: string;
    phone: string;
    newPassword: string;
  }): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await api.resetPassword(data);
      return { success: true, message: res.message || 'Password reset successfully!' };
    } catch (err: any) {
      console.warn('[Auth API] Reset password error:', err.message);
      return { success: false, message: err.message || 'Password reset failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('superfast_token');
    localStorage.removeItem('superfast_auth_user');
    setUser(null);
  };

  const switchRole = (newRole: UserRole) => {
    loginAsDemo(newRole);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        login,
        loginAsDemo,
        register,
        resetPassword,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
