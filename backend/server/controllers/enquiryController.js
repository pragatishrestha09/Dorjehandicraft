'use strict';

const Enquiry        = require('../models/Enquiry');
const Product        = require('../models/Product');
const { sendEnquiryNotification, sendEnquiryConfirmation } = require('../utils/mailer');
const { createError } = require('../middleware/errorHandler');

const enquiryController = {

  /**
   * POST /api/enquiries
   * Public — submit an enquiry.
   * Saves to DB and sends notification email.
   */
  async submit(req, res, next) {
    try {
      const { product_id, name, email, phone, message } = req.body;

      // Get client IP for spam tracking
      const ip_address = req.ip || req.headers['x-forwarded-for'] || null;

      // Optionally resolve product name for the email
      let productName = null;
      if (product_id) {
        const product = await Product.findById(parseInt(product_id, 10));
        productName   = product ? product.name : null;
      }

      // Save enquiry to DB
      const enquiry = await Enquiry.create({
        product_id: product_id ? parseInt(product_id, 10) : null,
        name:       name.trim(),
        email:      email.trim().toLowerCase(),
        phone:      phone ? phone.trim() : null,
        message:    message.trim(),
        ip_address,
      });

      // Send emails (non-blocking — errors are logged but don't fail the request)
      sendEnquiryNotification(enquiry, productName).catch(() => {});
      sendEnquiryConfirmation(enquiry, productName).catch(() => {});

      res.status(201).json({
        success: true,
        message: 'Your enquiry has been received. We will respond within 1–2 business days.',
      });
    } catch (err) {
      next(err);
    }
  },

  // ============================================================
  // Admin-only controllers
  // ============================================================

  /**
   * GET /api/admin/enquiries
   * Admin — list all enquiries.
   */
  async adminGetAll(req, res, next) {
    try {
      const { status } = req.query;
      const enquiries  = await Enquiry.findAll(status || null);
      const newCount   = await Enquiry.countNew();

      res.json({ success: true, data: enquiries, newCount });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/admin/enquiries/:id
   * Admin — get a single enquiry.
   */
  async adminGetOne(req, res, next) {
    try {
      const id      = parseInt(req.params.id, 10);
      const enquiry = await Enquiry.findById(id);

      if (!enquiry) {
        return next(createError('Enquiry not found.', 404));
      }

      // Mark as read when opened
      if (enquiry.status === 'new') {
        await Enquiry.updateStatus(id, 'read');
        enquiry.status = 'read';
      }

      res.json({ success: true, data: enquiry });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/admin/enquiries/:id/status
   * Admin — update enquiry status.
   */
  async adminUpdateStatus(req, res, next) {
    try {
      const id     = parseInt(req.params.id, 10);
      const { status } = req.body;

      const valid = ['new', 'read', 'replied', 'archived'];
      if (!valid.includes(status)) {
        return next(createError(`Status must be one of: ${valid.join(', ')}.`, 400));
      }

      await Enquiry.updateStatus(id, status);
      res.json({ success: true, message: 'Status updated.' });
    } catch (err) {
      next(err);
    }
  },

};

module.exports = enquiryController;
