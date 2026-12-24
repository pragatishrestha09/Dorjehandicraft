'use strict';

const express = require('express');
const { body, validationResult } = require('express-validator');
const authCtrl = require('../controllers/authController');

const router = express.Router();

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
}

router.post(
  '/signup',
  [
    body('name')
      .trim()
      .notEmpty().withMessage('Full name is required.')
      .isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters.'),
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required.')
      .isEmail().withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters.')
      .matches(/[A-Z]/).withMessage('Password must include at least one uppercase letter.')
      .matches(/[a-z]/).withMessage('Password must include at least one lowercase letter.')
      .matches(/[0-9]/).withMessage('Password must include at least one number.'),
  ],
  handleValidation,
  authCtrl.signup
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required.')
      .isEmail().withMessage('Please enter a valid email address.')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  authCtrl.login
);

router.post('/logout', authCtrl.logout);
router.get('/me', authCtrl.me);

module.exports = router;
