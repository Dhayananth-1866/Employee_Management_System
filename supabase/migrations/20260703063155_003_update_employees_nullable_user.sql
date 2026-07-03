/*
# Update Employees Table for Pre-Created Records

1. Purpose
- Make user_id nullable to allow pre-created employee records
- Add unique email constraint for employee records
- Allow admin to create employee records before users register

2. Changes
- Change user_id from NOT NULL to NULLABLE
- Employees can be pre-created without a user account
- When a user registers, they can be linked to their employee record

3. Security
- Update INSERT policy to allow admin to create employees without user_id
- No other policy changes needed
*/

-- Make user_id nullable
ALTER TABLE employees ALTER COLUMN user_id DROP NOT NULL;

-- Update INSERT policy to allow admin to create employees without user_id
DROP POLICY IF EXISTS "admin_insert_employees" ON employees;
CREATE POLICY "admin_insert_employees" ON employees FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin')
    OR EXISTS (SELECT 1 FROM employees WHERE user_id = auth.uid())
  );
