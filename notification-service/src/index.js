const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const logger = require('./utils/logger');
const notificationRoutes = require('./routes/notifications');
const eventHandler = require('./handlers/eventHandler');
const kafkaConsumer = require('./services/kafkaConsumer');

const app = express();
const PORT = process.env.HTTP_SERVER_PORT || 8084;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/notifications', notificationRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    message: 'Notification Service is running!',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize Kafka consumer
async function initializeKafka() {
  try {
    await kafkaConsumer.connect();
    await kafkaConsumer.subscribeToTopics();
    await kafkaConsumer.startConsuming();
    logger.info('Kafka consumer initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize Kafka consumer:', error);
    // Don't exit the process, just log the error
    // The service can still handle HTTP requests
  }
}

// Start server
app.listen(PORT, async () => {
  logger.info(`Notification service started on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Initialize Kafka consumer after server starts
  await initializeKafka();
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await kafkaConsumer.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await kafkaConsumer.disconnect();
  process.exit(0);
});

module.exports = app;
