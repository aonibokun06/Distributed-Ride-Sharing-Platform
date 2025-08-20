const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
    constructor() {
        this.transporter = null;
        this.initTransporter();
    }

    initTransporter() {
        // Check if we have real SMTP credentials
        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            // Use real SMTP credentials
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST || 'smtp.gmail.com',
                port: process.env.SMTP_PORT || 587,
                secure: false, // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
            logger.info('Using real SMTP configuration');
        } else {
            // For development/testing, we'll log emails instead of sending them
            this.transporter = nodemailer.createTransport({
                streamTransport: true,
                newline: 'unix',
                buffer: true
            });
            logger.info('Using development mode - emails will be logged only');
        }
    }

    async sendEmail(emailData) {
        try {
            const { to, subject, html } = emailData;
            
            const mailOptions = {
                from: 'noreply@rideshare.com',
                to: to,
                subject: subject,
                html: html
            };

            if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
                // In development, just log the email
                logger.info('📧 EMAIL WOULD BE SENT:', {
                    to: mailOptions.to,
                    subject: mailOptions.subject,
                    html: mailOptions.html
                });
                return { success: true, message: 'Email logged (development mode)' };
            }

            const info = await this.transporter.sendMail(mailOptions);
            logger.info('Email sent successfully:', info.messageId);
            return { success: true, messageId: info.messageId };
            
        } catch (error) {
            logger.error('Error sending email:', error);
            throw error;
        }
    }
}

module.exports = new EmailService();
