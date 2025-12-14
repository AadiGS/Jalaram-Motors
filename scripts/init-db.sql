-- Initial database setup script
-- This runs automatically when PostgreSQL container starts

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create initial schema (migrations will handle detailed tables)
-- This is just for container initialization

SELECT 'Database initialized successfully' AS status;

