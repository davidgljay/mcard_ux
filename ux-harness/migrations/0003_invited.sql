-- When David sent someone their test link (set and cleared from the admin page).
ALTER TABLE participants ADD COLUMN invited_at INTEGER;
