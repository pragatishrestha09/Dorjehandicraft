'use strict';

const nodemailer = require('nodemailer');

/**
 * Nodemailer transport.
 * Reads SMTP config from environment variables.
 * Falls back to Ethereal (test) transport if SMTP_HOST is not configured.
 */
let transport;

function getTransport() {
  if (transport) return transport;

  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    // Development fallback: log emails to console instead of sending
    console.warn('[Mailer] SMTP not configured. Emails will be logged to console only.');
    transport = {
      sendMail: async (options) => {
        console.log('[Mailer] SIMULATED EMAIL:');
        console.log('  To:', options.to);
        console.log('  Subject:', options.subject);
        console.log('  Text:', options.text || '(html only)');
        return { messageId: 'simulated' };
      },
    };
    return transport;
  }

  transport = nodemailer.createTransport({
    host:   process.env.SMTP_HOST,
    port:   parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transport;
}

/**
 * Send an enquiry notification email to the business.
 * @param {Object} enquiry - The enquiry data
 * @param {string} productName - Name of the product enquired about (or null)
 */
async function sendEnquiryNotification(enquiry, productName) {
  const to = process.env.ENQUIRY_RECIPIENT || process.env.SMTP_USER;
  const subject = productName
    ? `New Enquiry: ${productName} — from ${enquiry.name}`
    : `New General Enquiry — from ${enquiry.name}`;

  const text = `
New enquiry received on Himalayan Sacred Arts.

Name:    ${enquiry.name}
Email:   ${enquiry.email}
Phone:   ${enquiry.phone || 'Not provided'}
Product: ${productName || 'General enquiry'}

Message:
${enquiry.message}

---
Reply to this enquiry at: ${process.env.SITE_URL || 'http://localhost:3000'}/admin
  `.trim();

  const html = `
<div style="font-family: Georgia, serif; max-width: 600px; color: #17110c;">
  <h2 style="color: #5a1a1f; border-bottom: 1px solid #b8892b; padding-bottom: 10px;">
    New Enquiry — Himalayan Sacred Arts
  </h2>
  <table style="width:100%; border-collapse: collapse;">
    <tr><td style="padding: 6px 0; color:#5c4f3d; font-size:13px;">Name</td><td style="padding:6px 0;"><strong>${enquiry.name}</strong></td></tr>
    <tr><td style="padding: 6px 0; color:#5c4f3d; font-size:13px;">Email</td><td style="padding:6px 0;"><a href="mailto:${enquiry.email}">${enquiry.email}</a></td></tr>
    <tr><td style="padding: 6px 0; color:#5c4f3d; font-size:13px;">Phone</td><td style="padding:6px 0;">${enquiry.phone || 'Not provided'}</td></tr>
    <tr><td style="padding: 6px 0; color:#5c4f3d; font-size:13px;">Product</td><td style="padding:6px 0;">${productName || 'General enquiry'}</td></tr>
  </table>
  <h3 style="color:#5a1a1f; margin-top:20px;">Message</h3>
  <p style="line-height:1.8; background:#efe6d3; padding:16px; border-left:3px solid #b8892b;">
    ${enquiry.message.replace(/\n/g, '<br>')}
  </p>
</div>
  `.trim();

  try {
    const result = await getTransport().sendMail({ from: process.env.SMTP_USER, to, subject, text, html });
    console.log('[Mailer] Enquiry notification sent. MessageId:', result.messageId);
  } catch (err) {
    // Non-fatal — enquiry is already saved to DB
    console.error('[Mailer] Failed to send enquiry email:', err.message);
  }
}

/**
 * Send a confirmation email to the customer who submitted the enquiry.
 * @param {Object} enquiry
 * @param {string} productName
 */
async function sendEnquiryConfirmation(enquiry, productName) {
  const subject = 'We received your enquiry — Himalayan Sacred Arts';
  const text = `
Dear ${enquiry.name},

Thank you for your enquiry${productName ? ` about ${productName}` : ''}.

We have received your message and will respond within 1–2 business days.

Your message:
"${enquiry.message}"

Warm regards,
Himalayan Sacred Arts
Patan, Kathmandu Valley, Nepal
  `.trim();

  try {
    await getTransport().sendMail({
      from:    process.env.SMTP_USER,
      to:      enquiry.email,
      subject,
      text,
    });
  } catch (err) {
    console.error('[Mailer] Failed to send confirmation email:', err.message);
  }
}

module.exports = { sendEnquiryNotification, sendEnquiryConfirmation };
