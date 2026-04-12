import express, { Application } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import 'source-map-support/register';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { requestLogger } from './middlewares/logger.middleware';
import { globalLimiter } from './middlewares/rateLimit.middleware';
import { notFound, errorHandler } from './middlewares/error.middleware';
import authRoutes from './routes/auth.routes';
import formRoutes from './routes/form.routes';

const app: Application = express();

// Security middlewares
app.use(helmet());
app.use(
  cors({
    origin:
      env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    credentials: true,
  }),
);
app.use(requestLogger);
app.use(globalLimiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve landing page
app.get('/', (_req, res) => {
  res.sendFile(path.join(process.cwd(), 'index.html'));
});

// Swagger Documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint (Step 18)
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Auth Routes (Google OAuth, Me, Logout, Refresh)
app.use('/auth', authRoutes);

// Form Routes
app.use('/forms', formRoutes);

// Error handling (Steps 10 & 11)
app.use(notFound);
app.use(errorHandler);

export default app;
