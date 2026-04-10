import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'source-map-support/register';
import { env } from './config/env';
import { requestLogger } from './middlewares/logger.middleware';
import { globalLimiter } from './middlewares/rateLimit.middleware';
import { notFound, errorHandler } from './middlewares/error.middleware';

const app: Application = express();

// Security middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
    credentials: true,
  }),
);
app.use(requestLogger);
app.use(globalLimiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint (Step 18)
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Error handling (Steps 10 & 11)
app.use(notFound);
app.use(errorHandler);

export default app;
