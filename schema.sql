-- SupplyTrack database schema (fresh setup)
-- Run this in phpMyAdmin / MySQL CLI / TiDB console on an EMPTY database.
-- For an EXISTING database (e.g. the live TiDB one), run migration.sql instead.

CREATE DATABASE IF NOT EXISTS supplytrack_db;
USE supplytrack_db;

CREATE TABLE IF NOT EXISTS supplies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
    quantity INT NOT NULL DEFAULT 0,
    reorder_level INT NOT NULL DEFAULT 5,
    supplier VARCHAR(100) DEFAULT '',
    date_acquired DATE NULL,
    UNIQUE KEY uniq_supply_name_category (name, category)
);

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    supply_id INT NOT NULL,
    type ENUM('borrow', 'return') NOT NULL,
    quantity INT NOT NULL,
    borrower VARCHAR(100) NOT NULL DEFAULT '',
    purpose VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supply_id) REFERENCES supplies(id) ON DELETE CASCADE
);
