'use strict';

const express              = require('express');
const { body, validationResult } = require('express-validator');
const ctrl                 = require('../controllers/enquiryController');

const router = express.Router();

/**
 * POST /api/enquiries
 * Public — submit a product enquiry or general enquiry.
 */
router.post(
  '/',
  [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required.')
      .isLength({ max: 255 }).withMessage('Name must be under 255 characters.'),

    body('email')
      .trim()
      .notEmpty().withMessage('Email is required.')
      .isEmail().withMessage('A valid email address is required.')
      .normalizeEmail(),

    body('phone')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 50 }).withMessage('Phone number is too long.'),

    body('message')
      .trim()
      .notEmpty().withMessage('Message is required.')
      .isLength({ min: 10 }).withMessage('Message must be at least 10 characters.')
      .isLength({ max: 5000 }).withMessage('Message must be under 5000 characters.'),

    body('product_id')
      .optional({ checkFalsy: true })
      .isInt({ min: 1 }).withMessage('Invalid product ID.'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Please correct the following errors.',
        errors:  errors.array(),
      });
    }
    next();
  },
  ctrl.submit
);

module.exports = router;
