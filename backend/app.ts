import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { isDBConnected, ensureDBConnected, getDBDiagnostics } from './config/db';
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
 * Prevents database queries from executing when MongoDB is not connected.
 * Actively awaits in-flight connection handshakes before deciding to return 503.
 */
export const dbGuard = async (req: Request, res: Response, next: NextFunction) => {
  if (isDBConnected()) {
    return next();
  }

  // Actively wait up to 5 seconds for in-flight connection or reconnect
  const ready = await ensureDBConnected(5000);
  if (ready && isDBConnected()) {
    return next();
  }

  const diag = getDBDiagnostics();

  if (!diag.uriConfigured) {
    return res.status(503).json({
      success: false,
      message: 'Database is not configured. Please ensure MONGODB_URI is set in your Render environment variables.',
      code: 'DB_NOT_CONFIGURED',
      diagnostics: diag,
    });
  }

  return res.status(503).json({
    success: false,
    message: 'Database connection is initializing or currently unavailable. Please ensure 0.0.0.0/0 is whitelisted in MongoDB Atlas Network Access.',
    code: 'DB_NOT_READY',
    diagnostics: diag,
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
    diagnostics: '/api/diag',
  });
});

app.get('/api/health', (req: Request, res: Response) => {
  const diag = getDBDiagnostics();

  res.json({
    success: true,
    platform: 'SuperFast Truck Rental & Logistics Marketplace',
    serviceRegion: 'Assam, India',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: {
      connected: diag.connected,
      readyState: diag.readyState,
      stateName: diag.stateName,
      status: diag.connected ? 'operational' : diag.uriConfigured ? 'connecting_or_firewalled' : 'pending_configuration',
      uriConfigured: diag.uriConfigured,
      modelsRegistered: diag.models,
      userModelConnection: diag.userModelRegistered ? 'Registered on default connection' : 'Not registered',
      message: diag.connected
        ? 'Connected to MongoDB Atlas cluster (Database: superfast)'
        : diag.uriConfigured
          ? 'MongoDB URI is configured, but database is not connected. If deploying on Render, ensure 0.0.0.0/0 is added to MongoDB Atlas Network Access.'
          : 'MONGODB_URI environment variable is missing or placeholder in Render configuration.',
    },
  });
});

app.get('/api/diag', (req: Request, res: Response) => {
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV || 'development',
    database: getDBDiagnostics(),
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
