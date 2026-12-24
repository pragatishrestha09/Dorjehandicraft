-- ============================================================
-- Dorjehandicraft — Database Schema
-- MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS dorjehandicraft
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE dorjehandicraft;

-- ============================================================
-- Products table
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id          INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  name        VARCHAR(255)     NOT NULL,
  slug        VARCHAR(255)     NOT NULL UNIQUE,
  category    ENUM('Buddha', 'Tara', 'Deities', 'Others') NOT NULL DEFAULT 'Others',
  price       DECIMAL(12, 2)   NOT NULL,
  description TEXT             NOT NULL,
  image       VARCHAR(500)     NOT NULL DEFAULT '',
  featured    TINYINT(1)       NOT NULL DEFAULT 0,
  active      TINYINT(1)       NOT NULL DEFAULT 1,
  created_at  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_category (category),
  INDEX idx_featured (featured),
  INDEX idx_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Enquiries table
-- ============================================================
CREATE TABLE IF NOT EXISTS enquiries (
  id           INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  product_id   INT UNSIGNED     NULL,
  name         VARCHAR(255)     NOT NULL,
  email        VARCHAR(255)     NOT NULL,
  phone        VARCHAR(50)      NULL,
  message      TEXT             NOT NULL,
  status       ENUM('new', 'read', 'replied', 'archived') NOT NULL DEFAULT 'new',
  ip_address   VARCHAR(45)      NULL,
  created_at   TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_status (status),
  INDEX idx_product (product_id),
  INDEX idx_created (created_at),
  CONSTRAINT fk_enquiry_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Admin users table
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  username      VARCHAR(100)  NOT NULL UNIQUE,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  last_login    TIMESTAMP     NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Customer users table
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
  status        ENUM('ACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
  last_login    TIMESTAMP     NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
