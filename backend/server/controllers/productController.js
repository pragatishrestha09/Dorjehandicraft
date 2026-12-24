'use strict';

const Product        = require('../models/Product');
const { createError } = require('../middleware/errorHandler');

/**
 * Utility: generate a URL-safe slug from a product name.
 * @param {string} name
 * @returns {string}
 */
function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const productController = {

  /**
   * GET /api/products
   * Public — returns all active products, optional ?category= filter.
   */
  async getAll(req, res, next) {
    try {
      const { category } = req.query;
      const products = await Product.findAll(category || null);

      res.json({
        success: true,
        data: products,
        count: products.length,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/products/featured
   * Public — returns featured products for homepage.
   */
  async getFeatured(req, res, next) {
    try {
      const limit    = parseInt(req.query.limit || '3', 10);
      const products = await Product.findFeatured(limit);

      res.json({ success: true, data: products });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/products/:id
   * Public — returns a single product by ID.
   */
  async getOne(req, res, next) {
    try {
      const id      = parseInt(req.params.id, 10);
      const product = await Product.findById(id);

      if (!product) {
        return next(createError('Product not found.', 404));
      }

      res.json({ success: true, data: product });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/products/slug/:slug
   * Public — returns a single product by slug.
   */
  async getBySlug(req, res, next) {
    try {
      const product = await Product.findBySlug(req.params.slug);

      if (!product) {
        return next(createError('Product not found.', 404));
      }

      res.json({ success: true, data: product });
    } catch (err) {
      next(err);
    }
  },

  // ============================================================
  // Admin-only controllers (protected by requireAdminAuth)
  // ============================================================

  /**
   * GET /api/admin/products
   * Admin — returns all products (including inactive).
   */
  async adminGetAll(req, res, next) {
    try {
      const products = await Product.findAllAdmin();
      res.json({ success: true, data: products, count: products.length });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/admin/products
   * Admin — create a new product.
   */
  async create(req, res, next) {
    try {
      const { name, category, price, description, image, featured } = req.body;
      const slug = slugify(name);

      const product = await Product.create({
        name,
        slug,
        category,
        price: parseFloat(price),
        description,
        image: image || '',
        featured: featured || 0,
      });

      res.status(201).json({ success: true, data: product });
    } catch (err) {
      // MySQL duplicate entry (slug conflict)
      if (err.code === 'ER_DUP_ENTRY') {
        return next(createError('A product with this name already exists.', 409));
      }
      next(err);
    }
  },

  /**
   * PUT /api/admin/products/:id
   * Admin — update an existing product.
   */
  async update(req, res, next) {
    try {
      const id      = parseInt(req.params.id, 10);
      const existing = await Product.findById(id);

      if (!existing) {
        return next(createError('Product not found.', 404));
      }

      const { name, category, price, description, image, featured } = req.body;
      const slug = slugify(name);

      const updated = await Product.update(id, {
        name,
        slug,
        category,
        price: parseFloat(price),
        description,
        image:    image    || existing.image,
        featured: featured !== undefined ? featured : existing.featured,
      });

      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  },

  /**
   * DELETE /api/admin/products/:id
   * Admin — soft-delete a product.
   */
  async remove(req, res, next) {
    try {
      const id      = parseInt(req.params.id, 10);
      const product = await Product.findById(id);

      if (!product) {
        return next(createError('Product not found.', 404));
      }

      await Product.softDelete(id);
      res.json({ success: true, message: 'Product removed.' });
    } catch (err) {
      next(err);
    }
  },

};

module.exports = productController;
