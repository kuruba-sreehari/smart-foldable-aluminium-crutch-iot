// Load environment variables
require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./services/socketService');
const logger = require('./config/logger');

const startServer = async () => {
  // Connect to Database
  await connectDB();

  // Create HTTP Server
  const server = http.createServer(app);

  // Initialize Socket.IO
  initSocket(server);

  const PORT = process.env.PORT || 5000;

  server.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    logger.info(`REST API root: http://localhost:${PORT}/api`);
    logger.info(`WebSocket endpoint: ws://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  logger.error('Fatal server boot failure: ', error);
  process.exit(1);
});
