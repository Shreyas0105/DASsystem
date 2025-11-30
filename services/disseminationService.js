const nodemailer = require('nodemailer');
const User = require('../models/User');

const DisseminationService = {
  async dispatch(alert, channels) {
    console.log(`[DisseminationService] Dispatching alert "${alert.title}" via [${channels.join(', ')}]`);

    const results = [];

    for (const channel of channels) {
      try {
        switch (channel) {
          case 'sms':
            await this.sendSMS(alert);
            break;
          case 'email':
            await this.sendEmail(alert);
            break;
          case 'voice':
            await this.sendVoice(alert);
            break;
          case 'siren':
            await this.activateSiren(alert);
            break;
          default:
            console.warn(`[DisseminationService] Unknown channel: ${channel}`);
        }
        results.push({ channel, status: 'success' });
      } catch (error) {
        console.error(`[DisseminationService] Failed to dispatch to ${channel}:`, error);
        results.push({ channel, status: 'failed', error: error.message });
      }
    }
    return results;
  },

  async getTransporter() {
    if (this.transporter) return this.transporter;

    if (process.env.SMTP_HOST) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      console.log('✅ Configured real SMTP transporter');
    } else {
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('✅ Configured Ethereal Email transporter');
    }
    return this.transporter;
  },

  async sendSMS(alert) {
    // Mock SMS sending
    console.log(`[SMS] Sending SMS to recipients: "${alert.message}"`);
    return Promise.resolve();
  },

  async sendEmail(alert) {
    try {
      const transporter = await this.getTransporter();
      const users = await User.find({}, 'email name');
      console.log(`[Email] Found ${users.length} recipients.`);

      for (const user of users) {
        const info = await transporter.sendMail({
          from: `"Disaster Alert System" <${process.env.SMTP_USER}>`,
          to: user.email,
          subject: `🚨 ${alert.type.toUpperCase()} ALERT: ${alert.title}`,
          text: `${alert.message}\n\nINSTRUCTIONS:\n${alert.instructions.join('\n')}\n\nPlease check in at: http://localhost:5173/check-in?alertId=${alert._id}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ccc; border-radius: 5px;">
              <h1 style="color: #d32f2f;">${alert.type.toUpperCase()} ALERT</h1>
              <h2>${alert.title}</h2>
              <p><strong>Severity:</strong> ${alert.severity.toUpperCase()}</p>
              <p>${alert.message}</p>
              <h3>Immediate Instructions:</h3>
              <ul>
                ${alert.instructions.map(i => `<li>${i}</li>`).join('')}
              </ul>
              <hr />
              <p>Please confirm your safety status:</p>
              <a href="http://localhost:5173/check-in?alertId=${alert._id}" style="background-color: #1976d2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Check In Now</a>
            </div>
          `
        });

        console.log(`[Email] Sent to ${user.email}. MessageId: ${info.messageId}`);
        if (!process.env.SMTP_HOST) {
          console.log(`[Email] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
        }
      }
    } catch (error) {
      console.error('[Email] Error sending email:', error);
      throw error;
    }
  },

  async sendVoice(alert) {
    // Mock Voice Call
    console.log(`[Voice] Initiating voice calls for alert: "${alert.title}"`);
    return Promise.resolve();
  },

  async activateSiren(alert) {
    // Mock Siren Activation
    console.log(`[Siren] Activating sirens in affected zones: ${alert.safeZones.map(z => z.name).join(', ')}`);
    return Promise.resolve();
  }
};

module.exports = DisseminationService;
