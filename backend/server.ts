import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Load environment variables
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, './.env') });

import { app } from './app';
import { connectWithRetry, isDBConnected, getSafeMongoUri, connectDB, getDBDiagnostics } from './config/db';
import { seedDatabaseIfEmpty } from './seed/assamSeed';

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

export async function startServer() {
  console.log(`====================================================`);
  console.log(`🚀 Initializing SuperFast Backend Server...`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'production'}`);
  console.log(`📍 Operating Region: Assam Logistics Marketplace`);

  // 2. Initialize MongoDB connection & 3. Wait for MongoDB connection to succeed
  const uri = getSafeMongoUri();
  if (!uri) {
    console.error(`====================================================`);
    console.error(`❌ MONGODB_URI environment variable is not configured or contains placeholder.`);
    console.error(`👉 Action: Set your MONGODB_URI in the Render dashboard environment tab.`);
    console.error(`====================================================`);
  } else {
    try {
      console.log(`[Database Startup] Connecting to MongoDB Atlas cluster...`);
      const conn = await connectWithRetry(3, 2000);
      if (conn && isDBConnected()) {
        console.log(`✓ [Database Startup] MongoDB connected successfully.`);
        await seedDatabaseIfEmpty();
        console.log(`✓ [Database Startup] Seed data verified.`);
      }
    } catch (err: any) {
      console.error(`====================================================`);
      console.error(`⚠️ [Database Startup] Initial connection to MongoDB Atlas failed:`, err.message);
      console.error(`👉 Note for Render: Render uses dynamic IP addresses.`);
      console.error(`👉 Action: In MongoDB Atlas -> Network Access, add IP '0.0.0.0/0' (Allow access from anywhere).`);
      console.error(`👉 Background retry task will automatically connect once Atlas access is allowed.`);
      console.error(`====================================================`);

      // Start background reconnect task so the server automatically connects without redeploying
      const retryInterval = setInterval(async () => {
        if (isDBConnected()) {
          clearInterval(retryInterval);
          return;
        }
        try {
          const reconnected = await connectDB();
          if (reconnected && isDBConnected()) {
            console.log(`✓ [Background Reconnect] Connected successfully to MongoDB Atlas!`);
            await seedDatabaseIfEmpty();
            clearInterval(retryInterval);
          }
        } catch {
          // Keep retrying quietly
        }
      }, 5000);
    }
  }

  const diag = getDBDiagnostics();
  console.log(`[Database State] ReadyState: ${diag.readyState} (${diag.stateName})`);

  // 4. Start the Express server & 5. Accept API requests
  const server = app.listen(PORT, HOST, () => {
    console.log(`====================================================`);
    console.log(`🚀 SuperFast Logistics Backend running on port ${PORT}`);
    console.log(`📍 Operating Region: Assam Logistics Marketplace`);
    console.log(`🔗 Host Binding: http://${HOST}:${PORT}`);
    console.log(`🔗 API Base:     http://${HOST}:${PORT}/api`);
    console.log(`🩺 Health Check: http://${HOST}:${PORT}/api/health`);
    console.log(`🔍 Diagnostics:  http://${HOST}:${PORT}/api/diag`);
    console.log(`📦 DB Status:    ${isDBConnected() ? 'CONNECTED & OPERATIONAL' : 'CONNECTING / PENDING WHITELIST'}`);
    console.log(`====================================================`);
  });

  return server;
}

startServer();
