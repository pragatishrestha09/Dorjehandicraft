'use strict';

const express              = require('express');
const { body, validationResult } = require('express-validator');
const adminCtrl            = require('../controllers/adminController');
const productCtrl          = require('../controllers/productController');
const enquiryCtrl          = require('../controllers/enquiryController');
const { requireAdminAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// ============================================================
// AUTH ROUTES (public — no auth guard)
// ============================================================

router.post(
  '/login',
  [
    body('username').trim().notEmpty().withMessage('Username is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
  },
  adminCtrl.login
);

router.post('/logout', adminCtrl.logout);

// ============================================================
// PROTECTED ROUTES — require admin session from here on
// ============================================================

router.use(requireAdminAuth);

// Admin info
router.get('/me', adminCtrl.me);

// Products (admin CRUD)
router.get('/products',          productCtrl.adminGetAll);
router.post(
  '/products',
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('category').isIn(['Buddha', 'Tara', 'Deities', 'Others']).withMessage('Invalid category.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }
    next();
  },
  productCtrl.create
);
router.put(
  '/products/:id',
  [
    body('name').trim().notEmpty().withMessage('Product name is required.'),
    body('category').isIn(['Buddha', 'Tara', 'Deities', 'Others']).withMessage('Invalid category.'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }
    next();
  },
  productCtrl.update
);
router.delete('/products/:id', productCtrl.remove);

// Enquiries (admin management)
router.get('/enquiries',             enquiryCtrl.adminGetAll);
router.get('/enquiries/:id',         enquiryCtrl.adminGetOne);
router.patch('/enquiries/:id/status', enquiryCtrl.adminUpdateStatus);

module.exports = router;
