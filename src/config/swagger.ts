import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

/**
 * Swagger configuration options
 * This defines the base information and where to find the documentation
 */
const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Contactify Backend API Documentation',
      version: '1.0.0',
      description: 'API documentation for the Contactify SaaS backend',
      contact: {
        name: 'Antigravity Support',
      },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        // Since we use cookies, we document that here
        // Note: Swagger UI handles cookies automatically if they are present in the browser
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
        },
      },
    },
    security: [
      {
        cookieAuth: [],
      },
    ],
  },
  // Path to the API docs (YAML files)
  apis: ['./src/docs/swagger/*.yaml'],
};

export const swaggerSpec = swaggerJsdoc(options);
