'use strict';

const { pool } = require('../config/db');

/**
 * Enquiry model — all database queries for the enquiries table.
 */
const Enquiry = {

  /**
   * Save a new enquiry submission.
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async create({ product_id, name, email, phone, message, ip_address }) {
    const [result] = await pool.query(
      `INSERT INTO enquiries (product_id, name, email, phone, message, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [product_id || null, name, email, phone || null, message, ip_address || null]
    );
    return this.findById(result.insertId);
  },

  /**
   * Get a single enquiry by ID.
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const [rows] = await pool.query(
      `SELECT e.*, p.name AS product_name
       FROM enquiries e
       LEFT JOIN products p ON e.product_id = p.id
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Get all enquiries for admin (newest first).
   * @param {string|null} status - Filter by status
   * @returns {Promise<Array>}
   */
  async findAll(status = null) {
    if (status) {
      const [rows] = await pool.query(
        `SELECT e.*, p.name AS product_name
         FROM enquiries e
         LEFT JOIN products p ON e.product_id = p.id
         WHERE e.status = ?
         ORDER BY e.created_at DESC`,
        [status]
      );
      return rows;
    }
    const [rows] = await pool.query(
      `SELECT e.*, p.name AS product_name
       FROM enquiries e
       LEFT JOIN products p ON e.product_id = p.id
       ORDER BY e.created_at DESC`
    );
    return rows;
  },

  /**
   * Update enquiry status (admin only).
   * @param {number} id
   * @param {string} status
   */
  async updateStatus(id, status) {
    await pool.query(
      'UPDATE enquiries SET status = ? WHERE id = ?',
      [status, id]
    );
  },

  /**
   * Count new enquiries (for admin dashboard badge).
   * @returns {Promise<number>}
   */
  async countNew() {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS count FROM enquiries WHERE status = 'new'"
    );
    return rows[0].count;
  },

};

module.exports = Enquiry;
