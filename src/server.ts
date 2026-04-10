import app from './app';
import { env } from './config/env';
import { connectDB } from './config/database';
import logger from './utils/logger';

/**
 * Bootstraps the application by connecting to the database and starting the server.
 */
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Start Express Server
    const server = app.listen(env.PORT, () => {
      logger.info(`🚀 Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = () => {
      logger.info('🛑 Received signal to terminate. Closing server...');
      server.close(() => {
        logger.info('🏁 Server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('💥 Critical failure during bootstrap:', error);
    process.exit(1);
  }
};

startServer();
