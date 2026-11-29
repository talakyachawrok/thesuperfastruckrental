import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User, UserRole } from '../models/User';
import { generateToken, AuthRequest } from '../middleware/auth';
import { ensureDBConnected, isDBConnected, getDBDiagnostics } from '../config/db';

/**
 * Validates password requirements:
 * - At least 8 characters long
 * - Contains at least one letter and at least one number
 */
export function isPasswordValid(password: string): boolean {
  if (!password || typeof password !== 'string' || password.length < 8) {
    return false;
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
}

/**
 * Validates email format
 */
export function isEmailValid(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Validates phone format (supports Indian / international with 10-15 digits)
 */
export function isPhoneValid(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export async function registerUser(req: Request, res: Response) {
  try {
    // Step 1: Ensure database connection is ready before attempting any query
    const dbReady = await ensureDBConnected(8000);
    if (!dbReady || !isDBConnected()) {
      const diag = getDBDiagnostics();
      console.warn('[Register Safe Diagnostics] MongoDB is not ready at registration call. State:', diag.stateName);
      return res.status(503).json({
        success: false,
        message: 'Database connection is initializing or currently unavailable. Please ensure 0.0.0.0/0 is whitelisted in MongoDB Atlas Network Access.',
        code: 'DB_NOT_READY',
        diagnostics: diag,
      });
    }

    const { name, email, password, role, phone, companyName, city, avatar } = req.body;

    // Validate required fields
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full Name is required',
      });
    }

    if (!email || !isEmailValid(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address (e.g. name@company.com)',
      });
    }

    if (!phone || !isPhoneValid(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid 10-digit phone number (e.g. +91 98540 12345)',
      });
    }

    const selectedRole: UserRole = role === 'driver' || role === 'admin' ? role : 'customer';

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required',
      });
    }

    if (!isPasswordValid(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long and contain at least one letter and one number',
      });
    }

    // Step 2: Check duplicate email using User model on connected instance
    const emailExists = await User.findOne({ email: email.toLowerCase().trim() });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in.',
      });
    }

    // Step 3: Check duplicate phone
    const phoneExists = await User.findOne({ phone: phone.trim() });
    if (phoneExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this phone number already exists. Please sign in.',
      });
    }

    // Step 4: Create user with pre-save bcrypt password hashing
    const id = `usr-${Date.now().toString().slice(-6)}`;
    const user = await User.create({
      id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password, // Mongoose pre-save hook securely hashes using bcrypt
      role: selectedRole,
      phone: phone.trim(),
      companyName: companyName?.trim() || (selectedRole === 'customer' ? 'Independent Shipper' : 'Owner Operator Fleet'),
      city: city?.trim() || (selectedRole === 'customer' ? 'Guwahati, Assam' : 'Tinsukia, Assam'),
      avatar: avatar || (selectedRole === 'driver'
        ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
        : 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'),
      isVerified: selectedRole === 'customer',
    });

    const token = generateToken(user.id, user.role);

    res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to SuperFast.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        companyName: user.companyName,
        city: user.city,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    console.error('[Register Error]', err);
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'credential';
      return res.status(400).json({
        success: false,
        message: `An account with this ${field} already exists. Please sign in or use different details.`,
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }
    res.status(500).json({ success: false, message: err.message || 'Server error during registration' });
  }
}

export async function loginUser(req: Request, res: Response) {
  try {
    const dbReady = await ensureDBConnected(8000);
    if (!dbReady || !isDBConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is initializing or currently unavailable. Please try again in a few moments.',
        code: 'DB_NOT_READY',
      });
    }

    const { email, password } = req.body;

    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered email address or phone number',
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your password',
      });
    }

    const identifier = email.trim();

    // Look up user by email or phone, explicitly selecting password hash
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { phone: identifier },
      ],
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this email or phone number. Please check your credentials or register.',
      });
    }

    // If user has a password set (all registered users), verify hash with bcrypt
    if (user.password) {
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Incorrect password. Please verify your password and try again.',
        });
      }
    }

    const token = generateToken(user.id, user.role);

    res.json({
      success: true,
      message: 'Signed in successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        companyName: user.companyName,
        city: user.city,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    console.error('[Login Error]', err);
    res.status(500).json({ success: false, message: err.message || 'Server error during login' });
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const dbReady = await ensureDBConnected(8000);
    if (!dbReady || !isDBConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is initializing or currently unavailable. Please try again in a few moments.',
        code: 'DB_NOT_READY',
      });
    }

    const { email, phone, newPassword } = req.body;

    if (!email || !isEmailValid(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered email address',
      });
    }

    if (!phone || !isPhoneValid(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your registered phone number for verification',
      });
    }

    if (!newPassword || !isPasswordValid(newPassword)) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long and contain at least one letter and one number',
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
    }).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account matched the provided email and phone number combination.',
      });
    }

    user.password = newPassword;
    await user.save(); // Trigger bcrypt hashing in pre-save hook

    res.json({
      success: true,
      message: 'Password reset successfully. You can now log in with your new password.',
    });
  } catch (err: any) {
    console.error('[Reset Password Error]', err);
    res.status(500).json({ success: false, message: err.message || 'Server error during password reset' });
  }
}

export async function demoLogin(req: Request, res: Response) {
  try {
    const dbReady = await ensureDBConnected(8000);
    if (!dbReady || !isDBConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is initializing or currently unavailable. Please try again in a few moments.',
        code: 'DB_NOT_READY',
      });
    }

    const { role } = req.params;
    const targetEmail =
      role === 'driver'
        ? 'rahul.gogoi@superfast.in'
        : role === 'admin'
        ? 'admin@superfastassam.in'
        : 'priyanka.barua@brahmaputrademo.in';

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `Demo user for role '${role}' not found. Please initialize seed data.`,
      });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      success: true,
      message: `Logged in as ${user.name} (${user.role.toUpperCase()})`,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        companyName: user.companyName,
        city: user.city,
        isVerified: user.isVerified,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Error during demo login' });
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    res.json({
      success: true,
      user: req.user,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
}
