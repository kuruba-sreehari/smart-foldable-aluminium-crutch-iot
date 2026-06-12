const logger = require('../config/logger');

/**
 * Send Simulated Email alert.
 */
const sendEmail = async (recipientName, emailAddress, message) => {
  try {
    const fromEmail = process.env.EMAIL_FROM || 'alerts@crutchiq.com';
    const apiKey = process.env.SENDGRID_API_KEY;

    logger.info(`[Email Dispatch] Sending to %s <%s> from <%s>`, recipientName, emailAddress, fromEmail);
    logger.debug(`[Email Content] Message: "${message}"`);

    if (apiKey && apiKey !== 'mock_sendgrid_key_value') {
      // In production, instantiate sendgrid client and send:
      // await sgMail.send({ to: emailAddress, from: fromEmail, subject: 'CrutchIQ Emergency Alert', text: message });
    }

    return 'sent';
  } catch (error) {
    logger.error('Failed to send Email alert: ', error);
    return 'failed';
  }
};

/**
 * Send Simulated SMS alert.
 */
const sendSMS = async (recipientName, phoneNumber, message) => {
  try {
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    logger.info(`[SMS Dispatch] Sending to %s <%s> via Twilio %s`, recipientName, phoneNumber, twilioPhone);
    logger.debug(`[SMS Content] Message: "${message}"`);

    if (twilioSid && twilioSid !== 'mock_twilio_sid_value') {
      // In production, initialize Twilio client and send:
      // await twilioClient.messages.create({ body: message, from: twilioPhone, to: phoneNumber });
    }

    return 'sent';
  } catch (error) {
    logger.error('Failed to send SMS alert: ', error);
    return 'failed';
  }
};

/**
 * Send Simulated WhatsApp alert (Future integration placeholder).
 */
const sendWhatsApp = async (recipientName, phoneNumber, message) => {
  try {
    logger.info(`[WhatsApp Dispatch] Sending to %s <%s> (Future Integration)`, recipientName, phoneNumber);
    logger.debug(`[WhatsApp Content] Message: "${message}"`);

    // Placeholder for WhatsApp Business API or Twilio WhatsApp endpoint
    return 'sent'; // Simulating successful queuing/sending
  } catch (error) {
    logger.error('Failed to send WhatsApp alert: ', error);
    return 'failed';
  }
};

module.exports = {
  sendEmail,
  sendSMS,
  sendWhatsApp
};
