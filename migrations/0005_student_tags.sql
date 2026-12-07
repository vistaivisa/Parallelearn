-- Add student tags column to users
ALTER TABLE users ADD COLUMN tags TEXT NOT NULL DEFAULT '';
