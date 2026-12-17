-- SupplyTrack migration for an EXISTING database (run ONCE, in order).
-- Adds unit / reorder_level / supplier / date_acquired, duplicate protection,
-- and the borrow/return movements table.
-- NOTE: Step 5 fails if duplicate name+category rows already exist —
-- delete or rename the duplicates first, then re-run steps 5-6.

USE supplytrack_db;

-- 1. New supply columns
ALTER TABLE supplies ADD COLUMN unit VARCHAR(20) NOT NULL DEFAULT 'pcs';
ALTER TABLE supplies ADD COLUMN reorder_level INT NOT NULL DEFAULT 5;
ALTER TABLE supplies ADD COLUMN supplier VARCHAR(100) DEFAULT '';
ALTER TABLE supplies ADD COLUMN date_acquired DATE NULL;

-- 2. Borrow / return history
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

-- 3. Optional: prevent duplicate name+category supplies
ALTER TABLE supplies ADD UNIQUE KEY uniq_supply_name_category (name, category);
