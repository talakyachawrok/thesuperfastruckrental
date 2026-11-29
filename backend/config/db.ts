import './dnsFallback';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from process cwd, root .env, or backend .env
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

/**
 * Global connection cache for resilient connection reuse across invocations
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

const READY_STATE_NAMES = ['disconnected', 'connected', 'connecting', 'disconnecting'] as const;

let listenersConfigured = false;
function setupConnectionListeners() {
  if (listenersConfigured) return;
  listenersConfigured = true;

  mongoose.connection.on('connected', () => {
    console.log('[MongoDB] Connection event: CONNECTED (readyState=1)');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error event:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Connection event: DISCONNECTED (readyState=0)');
    cached.conn = null;
    cached.promise = null;
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[MongoDB] Connection event: RECONNECTED (readyState=1)');
  });
}

/**
 * Validates and returns the configured MongoDB URI safely
 * Never exposes passwords or tokens in logs
 */
export function getSafeMongoUri(): string | null {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return null;
  }
  if (uri.includes('<db_password>') || uri.includes('<password>')) {
    return null;
  }
  return uri;
}

/**
 * Checks if the primary Mongoose instance is fully connected
 */
export function isDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

/**
 * Connects to MongoDB Atlas using Mongoose
 * Uses singleton caching and ensures bufferCommands is NEVER disabled
 */
export async function connectDB(): Promise<typeof mongoose | null> {
  // If already connected, return cached instance immediately
  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose;
    return cached.conn;
  }

  const uri = getSafeMongoUri();
  if (!uri) {
    if (!process.env.MONGODB_URI?.trim()) {
      console.error('[MongoDB] Configuration Error: MONGODB_URI environment variable is missing.');
      console.error('[MongoDB] 👉 Action: Set MONGODB_URI in your Render environment variables dashboard.');
    } else {
      console.error('[MongoDB] Configuration Error: MONGODB_URI contains a placeholder password.');
      console.error('[MongoDB] 👉 Action: Replace <password> in your Render environment variables with your actual database user password.');
    }
    return null;
  }

  // If a connection promise is already in flight, reuse it
  if (cached.promise) {
    return cached.promise;
  }

  const opts: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    dbName: 'superfast',
    autoIndex: true,
  };

  setupConnectionListeners();

  cached.promise = mongoose
    .connect(uri, opts)
    .then((mongooseInstance) => {
      console.log(`[MongoDB] Connected successfully to Atlas cluster (Database: superfast)`);
      cached.conn = mongooseInstance;
      return mongooseInstance;
    })
    .catch((error) => {
      cached.promise = null;
      cached.conn = null;
      console.error('[MongoDB] Connection failed:', error.message);
      throw error;
    });

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }
}

/**
 * Active connection waiter for endpoints.
 * Ensures the connection is ready before database operations run.
 * Waits up to timeoutMs if a connection is currently handshaking or reconnecting.
 */
export async function ensureDBConnected(timeoutMs = 10000): Promise<boolean> {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  const uri = getSafeMongoUri();
  if (!uri) {
    return false;
  }

  try {
    const connectPromise = connectDB();
    if (!connectPromise) return false;

    const timeoutPromise = new Promise<boolean>((resolve) =>
      setTimeout(() => resolve(mongoose.connection.readyState === 1), timeoutMs)
    );

    await Promise.race([connectPromise, timeoutPromise]);
    return mongoose.connection.readyState === 1;
  } catch (err: any) {
    console.warn('[MongoDB ensureDBConnected] Attempt resulted in:', err.message);
    return false;
  }
}

/**
 * Startup helper that attempts connection with retries before server listen
 */
export async function connectWithRetry(maxRetries = 3, delayMs = 2000): Promise<typeof mongoose | null> {
  const uri = getSafeMongoUri();
  if (!uri) {
    return connectDB();
  }

  let lastError: any = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      if (attempt > 1) {
        console.log(`[MongoDB] Retrying connection (Attempt ${attempt}/${maxRetries})...`);
      }
      const conn = await connectDB();
      if (conn && mongoose.connection.readyState === 1) {
        return conn;
      }
    } catch (err: any) {
      lastError = err;
      console.warn(`[MongoDB] Attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  if (lastError) {
    throw lastError;
  }
  return null;
}

/**
 * Returns safe diagnostic info about MongoDB connection state without exposing secrets
 */
export function getDBDiagnostics() {
  const readyState = mongoose.connection.readyState;
  const stateName = READY_STATE_NAMES[readyState] || 'unknown';
  const uriConfigured = Boolean(
    process.env.MONGODB_URI?.trim() &&
    !process.env.MONGODB_URI.includes('<db_password>') &&
    !process.env.MONGODB_URI.includes('<password>')
  );

  return {
    connected: readyState === 1,
    readyState,
    stateName,
    uriConfigured,
    modelCount: Object.keys(mongoose.models).length,
    userModelRegistered: Boolean(mongoose.models.User),
    models: Object.keys(mongoose.models),
  };
}
