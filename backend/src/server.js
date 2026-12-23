// Fastify Server Entry Point
import dotenv from 'dotenv';
dotenv.config();

import { buildApp } from './app.js';
import prisma from './prisma.js';
import { getComplianceConfigStatus } from './utils/rbac.js';

const PORT = parseInt(process.env.PORT || '5001', 10);
const HOST = process.env.HOST || '127.0.0.1';

async function start() {
  const app = await buildApp({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        process.env.NODE_ENV !== 'production'
          ? {
              target: 'pino/file',
              options: { destination: 1 }, // stdout
            }
          : undefined,
    },
  });

  // Graceful shutdown signals
  const signals = ['SIGINT', 'SIGTERM'];
  for (const signal of signals) {
    process.on(signal, async () => {
      app.log.info(`Received ${signal}, closing server gracefully...`);
      try {
        await app.close();
        await prisma.$disconnect();
        process.exit(0);
      } catch (err) {
        app.log.error(err, 'Error during graceful shutdown');
        process.exit(1);
      }
    });
  }

  try {
    const complianceConfig = getComplianceConfigStatus();
    if (!complianceConfig.configured) {
      const missing = [];
      if (!complianceConfig.hasComplianceApiKey && !complianceConfig.hasAdminFallbackKey) {
        missing.push('COMPLIANCE_API_KEY');
      }
      if (!complianceConfig.hasOfficerId) {
        missing.push('COMPLIANCE_OFFICER_ID');
      }
      if (!complianceConfig.hasOfficerName) {
        missing.push('COMPLIANCE_OFFICER_NAME');
      }
      app.log.warn(`Compliance auth configuration incomplete (missing: ${missing.join(', ')}); all /api/admin/metadata/* endpoints will fail closed (SERVER_AUTH_NOT_CONFIGURED).`);
    }
    const address = await app.listen({ port: PORT, host: HOST });
    app.log.info(`Server successfully listening at ${address}`);
    console.log(`\n============================================================`);
    console.log(`India Mutual Fund Tracker API Server`);
    console.log(`Running on: ${address}`);
    console.log(`Database: mf_tracker`);
    console.log(`Health Check: ${address}/api/health`);
    console.log(`============================================================\n`);
  } catch (err) {
    console.error('Fatal error starting server:', err);
    process.exit(1);
  }
}

start();
