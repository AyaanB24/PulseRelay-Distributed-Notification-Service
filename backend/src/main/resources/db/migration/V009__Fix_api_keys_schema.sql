-- V009: Fix API Keys Schema - Add ALL Missing Columns
-- This migration fixes incomplete schema: adds name, key_prefix, expires_at, last_used_at
-- And removes user_id column (from erroneous user auth system)

-- Add ALL missing columns
ALTER TABLE api_keys
ADD COLUMN IF NOT EXISTS name VARCHAR(255),
ADD COLUMN IF NOT EXISTS key_prefix VARCHAR(10),
ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS last_used_at TIMESTAMP;

-- Drop old indexes that include wrong columns
DROP INDEX IF EXISTS idx_api_key_user_id;

-- Drop the foreign key constraint to users table (if it exists)
ALTER TABLE api_keys
DROP CONSTRAINT IF EXISTS api_keys_user_id_fkey;

-- Drop the user_id column if it exists
ALTER TABLE api_keys
DROP COLUMN IF EXISTS user_id;

-- Set default values for existing rows
UPDATE api_keys SET name = 'default' WHERE name IS NULL;
UPDATE api_keys SET key_prefix = 'pr' WHERE key_prefix IS NULL;

-- Make columns NOT NULL
ALTER TABLE api_keys ALTER COLUMN name SET NOT NULL;
ALTER TABLE api_keys ALTER COLUMN key_prefix SET NOT NULL;

-- Recreate indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_api_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_key_tenant_id ON api_keys(tenant_id);

-- Final schema after migration:
-- - id (UUID, PK)
-- - tenant_id (UUID, FK to tenants)
-- - name (VARCHAR, NOT NULL)
-- - key_hash (VARCHAR, unique)
-- - key_prefix (VARCHAR, NOT NULL)
-- - status (VARCHAR)
-- - last_used_at (TIMESTAMP, nullable)
-- - expires_at (TIMESTAMP, nullable)
-- - created_at (TIMESTAMP)
-- - updated_at (TIMESTAMP)
