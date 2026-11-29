-- V010: Fix Tenants Schema
-- Remove owner_id column (tenants are not owned by users, no user authentication system)
-- This migration aligns the database schema with the corrected entity design

-- Drop the owner_id column if it exists (safe operation for existing databases)
ALTER TABLE tenants
DROP COLUMN IF EXISTS owner_id;

-- Verify the table structure now only has tenant-based fields
-- Final schema:
-- - id (UUID, PK)
-- - organization_name (VARCHAR)
-- - contact_email (VARCHAR)
-- - status (VARCHAR: ACTIVE, SUSPENDED)
-- - created_at (TIMESTAMP)
-- - updated_at (TIMESTAMP)
