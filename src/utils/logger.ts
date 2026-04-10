import pino from 'pino';
import { env } from '../config/env';

/**
 * Configure pino logger with support for both production and development environments.
 * Development: Uses pino-pretty for human-readable output.
 * Production: Uses standard JSON format for centralized logging compatibility.
 */
const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            ignore: 'pid,hostname',
            translateTime: 'SYS:standard',
          },
        }
      : undefined,
});

export default logger;
