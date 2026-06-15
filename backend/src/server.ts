import app from './app';
import { connectDB } from './config/database';
import { config } from './config';
import { logger } from './utils/logger';

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(config.port, () => {
      logger.info(`
╔════════════════════════════════════════════════╗
║          CloudHire API Server Started          ║
╠════════════════════════════════════════════════╣
║  Environment: ${config.env.padEnd(32)}║
║  Port:        ${String(config.port).padEnd(32)}║
║  API:         /api/${config.apiVersion.padEnd(30)}║
╚════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      server.close(() => {
        logger.info('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (err: Error) => {
      logger.error(`Unhandled Rejection: ${err.message}`, { stack: err.stack });
      gracefulShutdown('unhandledRejection');
    });

    process.on('uncaughtException', (err: Error) => {
      logger.error(`Uncaught Exception: ${err.message}`, { stack: err.stack });
      gracefulShutdown('uncaughtException');
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error}`);
    process.exit(1);
  }
};

startServer();
