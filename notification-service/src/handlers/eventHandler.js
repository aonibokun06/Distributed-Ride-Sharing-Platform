const logger = require('../utils/logger');

// Event handler for processing events from other services
// This will be expanded when Kafka is integrated

class EventHandler {
  constructor() {
    this.handlers = new Map();
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    // Register event handlers for different event types
    this.handlers.set('user.created', this.handleUserCreated.bind(this));
    this.handlers.set('ride.requested', this.handleRideRequested.bind(this));
    this.handlers.set('ride.accepted', this.handleRideAccepted.bind(this));
    this.handlers.set('ride.completed', this.handleRideCompleted.bind(this));
    this.handlers.set('ride.cancelled', this.handleRideCancelled.bind(this));
    this.handlers.set('payment.processed', this.handlePaymentProcessed.bind(this));
    this.handlers.set('payment.failed', this.handlePaymentFailed.bind(this));
  }

  async handleEvent(eventType, eventData) {
    try {
      logger.info(`Processing event: ${eventType}`, { eventData });

      const handler = this.handlers.get(eventType);
      if (!handler) {
        logger.warn(`No handler found for event type: ${eventType}`);
        return;
      }

      await handler(eventData);
      logger.info(`Successfully processed event: ${eventType}`);
    } catch (error) {
      logger.error(`Error processing event ${eventType}:`, error);
      throw error;
    }
  }

  async handleUserCreated(eventData) {
    // Send welcome notification to new user
    const notification = {
      userId: eventData.userId,
      type: 'email',
      title: 'Welcome to RideShare!',
      message: `Welcome ${eventData.firstName}! Your account has been created successfully.`,
      data: {
        eventType: 'user.created',
        userId: eventData.userId
      }
    };

    // In a real implementation, this would be sent through the notification service
    logger.info('Sending welcome notification for new user:', notification);
  }

  async handleRideRequested(eventData) {
    // Send confirmation notification to user
    const notification = {
      userId: eventData.userId,
      type: 'push',
      title: 'Ride Requested',
      message: `Your ride has been requested. We're looking for a driver near you.`,
      data: {
        eventType: 'ride.requested',
        rideId: eventData.rideId,
        estimatedFare: eventData.estimatedFare
      }
    };

    logger.info('Sending ride requested notification:', notification);
  }

  async handleRideAccepted(eventData) {
    // Send notification that driver has accepted the ride
    const notification = {
      userId: eventData.userId,
      type: 'push',
      title: 'Driver Found!',
      message: `Great news! A driver has accepted your ride. They'll arrive in ${eventData.estimatedWaitTime} minutes.`,
      data: {
        eventType: 'ride.accepted',
        rideId: eventData.rideId,
        driverId: eventData.driverId,
        estimatedWaitTime: eventData.estimatedWaitTime
      }
    };

    logger.info('Sending ride accepted notification:', notification);
  }

  async handleRideCompleted(eventData) {
    // Send ride completion notification
    const notification = {
      userId: eventData.userId,
      type: 'email',
      title: 'Ride Completed',
      message: `Your ride has been completed. Total fare: $${eventData.fare}. Thank you for using RideShare!`,
      data: {
        eventType: 'ride.completed',
        rideId: eventData.rideId,
        fare: eventData.fare
      }
    };

    logger.info('Sending ride completed notification:', notification);
  }

  async handleRideCancelled(eventData) {
    // Send cancellation notification
    const notification = {
      userId: eventData.userId,
      type: 'push',
      title: 'Ride Cancelled',
      message: `Your ride has been cancelled. ${eventData.reason || 'No reason provided'}`,
      data: {
        eventType: 'ride.cancelled',
        rideId: eventData.rideId,
        reason: eventData.reason
      }
    };

    logger.info('Sending ride cancelled notification:', notification);
  }

  async handlePaymentProcessed(eventData) {
    // Send payment confirmation
    const notification = {
      userId: eventData.userId,
      type: 'email',
      title: 'Payment Successful',
      message: `Payment of $${eventData.amount} has been processed successfully for your ride.`,
      data: {
        eventType: 'payment.processed',
        paymentId: eventData.paymentId,
        amount: eventData.amount,
        rideId: eventData.rideId
      }
    };

    logger.info('Sending payment processed notification:', notification);
  }

  async handlePaymentFailed(eventData) {
    // Send payment failure notification
    const notification = {
      userId: eventData.userId,
      type: 'email',
      title: 'Payment Failed',
      message: `Payment of $${eventData.amount} failed. Please check your payment method and try again.`,
      data: {
        eventType: 'payment.failed',
        paymentId: eventData.paymentId,
        amount: eventData.amount,
        rideId: eventData.rideId,
        errorCode: eventData.errorCode
      }
    };

    logger.info('Sending payment failed notification:', notification);
  }
}

// Create singleton instance
const eventHandler = new EventHandler();

module.exports = eventHandler;
