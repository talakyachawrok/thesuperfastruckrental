import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { isDBConnected } from './config/db';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './routes/authRoutes';
import truckRoutes from './routes/truckRoutes';
import loadRoutes from './routes/loadRoutes';
import offerRoutes from './routes/offerRoutes';
import bookingRoutes from './routes/bookingRoutes';
import adminRoutes from './routes/adminRoutes';
import notificationRoutes from './routes/notificationRoutes';

export const app = express();

// Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

/**
 * Database Readiness Guard
 * Prevents database queries from executing when MongoDB is not connected,
 * returning a clean 503 instead of crashing with unhandled Mongoose buffer errors.
 */
export const dbGuard = (req: Request, res: Response, next: NextFunction) => {
  if (isDBConnected()) {
    return next();
  }

  const uriMissing = !process.env.MONGODB_URI?.trim() ||
    process.env.MONGODB_URI.includes('<db_password>') ||
    process.env.MONGODB_URI.includes('<password>');

  if (uriMissing) {
    return res.status(503).json({
      success: false,
      message: 'Database is not configured. Please ensure MONGODB_URI is set in your Render environment variables.',
      code: 'DB_NOT_CONFIGURED',
    });
  }

  return res.status(503).json({
    success: false,
    message: 'Database connection is initializing or currently unavailable. Please try again in a few moments.',
    code: 'DB_NOT_READY',
  });
};

// Root & Health Diagnostics Routes (Public - does not require active DB)
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    platform: 'SuperFast Truck Rental & Logistics Marketplace',
    serviceRegion: 'Assam, India',
    status: 'online',
    health: '/api/health',
  });
});

app.get('/api/health', (req: Request, res: Response) => {
  const connected = isDBConnected();
  const uriConfigured = Boolean(
    process.env.MONGODB_URI?.trim() &&
    !process.env.MONGODB_URI.includes('<db_password>') &&
    !process.env.MONGODB_URI.includes('<password>')
  );

  res.json({
    success: true,
    platform: 'SuperFast Truck Rental & Logistics Marketplace',
    serviceRegion: 'Assam, India',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: {
      connected,
      status: connected ? 'operational' : uriConfigured ? 'connecting_or_firewalled' : 'pending_configuration',
      message: connected
        ? 'Connected to MongoDB Atlas cluster (Database: superfast)'
        : uriConfigured
          ? 'MongoDB URI is configured, but database is not connected. If deploying on Render, ensure 0.0.0.0/0 is added to MongoDB Atlas Network Access.'
          : 'MONGODB_URI environment variable is missing or placeholder in Render configuration.',
    },
  });
});

// Database-dependent API Routes (Protected by dbGuard)
app.use('/api/auth', dbGuard, authRoutes);
app.use('/api/trucks', dbGuard, truckRoutes);
app.use('/api/loads', dbGuard, loadRoutes);
app.use('/api/offers', dbGuard, offerRoutes);
app.use('/api/bookings', dbGuard, bookingRoutes);
app.use('/api/admin', dbGuard, adminRoutes);
app.use('/api/notifications', dbGuard, notificationRoutes);

// Global Error Handler
app.use(errorHandler);
