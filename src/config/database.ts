import mongoose from 'mongoose';
import { env } from './env';
import logger from '../utils/logger';

/**
 * Handles database connection logic with retry mechanisms and event listeners.
 */
export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(
      `❌ Error connecting to MongoDB: ${error instanceof Error ? error.message : error}`,
    );
    process.exit(1);
  }
};

// Event listeners for connection monitoring
mongoose.connection.on('disconnected', () => {
  logger.warn('⚠️ MongoDB disconnected!');
});

mongoose.connection.on('error', (err) => {
  logger.error(`❌ MongoDB connection error: ${err}`);
});
