
-- Allow doctors to have their own login role.
ALTER TABLE users
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users
ADD CONSTRAINT users_role_check
CHECK (role IN ('patient', 'clinic', 'admin', 'doctor'));

-- Link a doctor profile to its login account.
-- Existing doctors remain unchanged and can be linked later.
ALTER TABLE doctors
ADD COLUMN IF NOT EXISTS user_id INT UNIQUE
REFERENCES users(id) ON DELETE SET NULL;
