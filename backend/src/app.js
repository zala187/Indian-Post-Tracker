// Fastify App Factory
import Fastify from 'fastify';
import cors from '@fastify/cors';
import healthRoutes from './routes/health.js';
import fundsRoutes from './routes/funds.js';
import securitiesRoutes from './routes/securities.js';
import syncLogsRoutes from './routes/syncLogs.js';
import adminMetadataRoutes from './routes/adminMetadata.js';

export async function buildApp(opts = {}) {
  const app = Fastify({
    logger: opts.logger ?? {
      level: process.env.NODE_ENV === 'test' ? 'silent' : 'info',
    },
    ...opts,
  });

  // Enable Cross-Origin Resource Sharing (CORS) for future React frontend
  await app.register(cors, {
    origin: (origin, cb) => {
      // Allow localhost dev servers (Vite, CRA) or requests without origin (curl, server-to-server)
      if (!origin || /^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) {
        cb(null, true);
        return;
      }
      cb(null, true); // Permissive in development
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
    credentials: true,
  });

  // Gracefully parse application/json empty bodies as {} to prevent FST_ERR_CTP_EMPTY_JSON_BODY
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, body, done) => {
    if (!body || body.trim() === '') {
      done(null, {});
      return;
    }
    try {
      const json = JSON.parse(body);
      done(null, json);
    } catch (err) {
      err.statusCode = 400;
      done(err, undefined);
    }
  });

  // Register API Routes under the /api prefix
  await app.register(healthRoutes, { prefix: '/api' });
  await app.register(fundsRoutes, { prefix: '/api' });
  await app.register(securitiesRoutes, { prefix: '/api' });
  await app.register(syncLogsRoutes, { prefix: '/api' });
  await app.register(adminMetadataRoutes, { prefix: '/api' });

  // 404 Route Not Found Handler
  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({
      success: false,
      error: {
        message: `Route '${request.method} ${request.url}' not found on server`,
        code: 'ROUTE_NOT_FOUND',
        statusCode: 404,
      },
    });
  });

  // Centralized Error Handler
  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    const statusCode = error.statusCode || 500;
    reply.code(statusCode).send({
      success: false,
      error: {
        message: statusCode === 500 ? 'An unexpected server error occurred' : error.message,
        code: error.code || 'INTERNAL_SERVER_ERROR',
        statusCode,
      },
    });
  });

  return app;
}

export default buildApp;
