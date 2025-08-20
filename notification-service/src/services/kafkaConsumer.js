const { Kafka } = require('kafkajs');
const logger = require('../utils/logger');
const emailService = require('./emailService');

class KafkaConsumer {
    constructor() {
        this.kafka = new Kafka({
            clientId: 'notification-service',
            brokers: [process.env.KAFKA_BOOTSTRAP_SERVERS || 'kafka:29092']
        });
        
        this.consumer = this.kafka.consumer({ 
            groupId: 'notification-service-group' 
        });
    }

    async connect() {
        try {
            await this.consumer.connect();
            logger.info('Connected to Kafka');
        } catch (error) {
            logger.error('Failed to connect to Kafka:', error);
            throw error;
        }
    }

    async disconnect() {
        try {
            await this.consumer.disconnect();
            logger.info('Disconnected from Kafka');
        } catch (error) {
            logger.error('Error disconnecting from Kafka:', error);
        }
    }

    async subscribeToTopics() {
        try {
            await this.consumer.subscribe({ 
                topic: 'ride-events', 
                fromBeginning: false 
            });
            
            logger.info('Subscribed to ride-events topic');
        } catch (error) {
            logger.error('Failed to subscribe to topics:', error);
            throw error;
        }
    }

    async startConsuming() {
        try {
            await this.consumer.run({
                eachMessage: async ({ topic, partition, message }) => {
                    try {
                        const event = JSON.parse(message.value.toString());
                        logger.info(`Received event from topic ${topic}:`, event);
                        
                        if (event.type === 'RIDE_BOOKED') {
                            await this.sendRideBookingEmail(event.data);
                        }
                    } catch (error) {
                        logger.error(`Error processing message from topic ${topic}:`, error);
                    }
                },
            });
            
            logger.info('Started consuming messages from Kafka');
        } catch (error) {
            logger.error('Failed to start consuming:', error);
            throw error;
        }
    }

    async sendRideBookingEmail(rideData) {
        try {
            const { userId, rideId, pickupLocation, dropoffLocation, estimatedPrice } = rideData;
            
            // Use the email configured in environment variables
            const userEmail = process.env.SMTP_USER;
            
            const emailData = {
                to: userEmail,
                subject: 'Ride Booking Confirmed!',
                html: `
                    <h2>Your ride has been booked!</h2>
                    <p><strong>Ride ID:</strong> ${rideId}</p>
                    <p><strong>Pickup:</strong> ${pickupLocation}</p>
                    <p><strong>Dropoff:</strong> ${dropoffLocation}</p>
                    <p><strong>Estimated Price:</strong> $${estimatedPrice}</p>
                    <p>Thank you for using RideShare!</p>
                `
            };
            
            await emailService.sendEmail(emailData);
            logger.info(`Ride booking email sent to ${userEmail} for ride ${rideId}`);
        } catch (error) {
            logger.error('Error sending ride booking email:', error);
        }
    }
}

module.exports = new KafkaConsumer();
