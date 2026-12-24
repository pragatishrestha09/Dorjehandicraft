'use strict';

const express   = require('express');
const { body }  = require('express-validator');
const ctrl      = require('../controllers/productController');

const router = express.Router();

// ============================================================
// PUBLIC ROUTES
// ============================================================

// GET /api/products — list all active products (optional ?category=)
router.get('/', ctrl.getAll);

// GET /api/products/featured — get featured products for homepage
router.get('/featured', ctrl.getFeatured);

// GET /api/products/slug/:slug — get product by slug
router.get('/slug/:slug', ctrl.getBySlug);

// GET /api/products/:id — get product by ID
router.get('/:id', ctrl.getOne);

module.exports = router;
