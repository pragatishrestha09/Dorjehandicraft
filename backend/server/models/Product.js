'use strict';

const { pool } = require('../config/db');

/**
 * Product model — all database queries for the products table.
 * Returns plain objects; no ORM magic.
 */
const Product = {

  /**
   * Get all active products, optionally filtered by category.
   * @param {string|null} category
   * @returns {Promise<Array>}
   */
  async findAll(category = null) {
    if (category && category !== 'All') {
      const [rows] = await pool.query(
        'SELECT * FROM products WHERE active = 1 AND category = ? ORDER BY featured DESC, created_at DESC',
        [category]
      );
      return rows;
    }
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE active = 1 ORDER BY featured DESC, created_at DESC'
    );
    return rows;
  },

  /**
   * Get featured products for homepage display.
   * @param {number} limit
   * @returns {Promise<Array>}
   */
  async findFeatured(limit = 3) {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE active = 1 AND featured = 1 ORDER BY created_at DESC LIMIT ?',
      [limit]
    );
    return rows;
  },

  /**
   * Get a single product by ID.
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE id = ? AND active = 1',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Get a single product by slug.
   * @param {string} slug
   * @returns {Promise<Object|null>}
   */
  async findBySlug(slug) {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE slug = ? AND active = 1',
      [slug]
    );
    return rows[0] || null;
  },

  /**
   * Create a new product (admin only).
   * @param {Object} data
   * @returns {Promise<Object>} The created product
   */
  async create({ name, slug, category, price, description, image, featured = 0 }) {
    const [result] = await pool.query(
      `INSERT INTO products (name, slug, category, price, description, image, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, category, price, description, image, featured ? 1 : 0]
    );
    return this.findById(result.insertId);
  },

  /**
   * Update an existing product (admin only).
   * @param {number} id
   * @param {Object} data
   * @returns {Promise<Object|null>}
   */
  async update(id, { name, slug, category, price, description, image, featured }) {
    await pool.query(
      `UPDATE products
       SET name = ?, slug = ?, category = ?, price = ?, description = ?, image = ?, featured = ?
       WHERE id = ?`,
      [name, slug, category, price, description, image, featured ? 1 : 0, id]
    );
    return this.findById(id);
  },

  /**
   * Soft-delete a product (sets active = 0).
   * @param {number} id
   */
  async softDelete(id) {
    await pool.query(
      'UPDATE products SET active = 0 WHERE id = ?',
      [id]
    );
  },

  /**
   * Hard-delete a product (admin use with caution).
   * @param {number} id
   */
  async hardDelete(id) {
    await pool.query('DELETE FROM products WHERE id = ?', [id]);
  },

  /**
   * Get all products regardless of active status (admin use).
   * @returns {Promise<Array>}
   */
  async findAllAdmin() {
    const [rows] = await pool.query(
      'SELECT * FROM products ORDER BY featured DESC, created_at DESC'
    );
    return rows;
  },

};

module.exports = Product;
