/*
# Fix RLS Policy and Link Users to Employees

1. Purpose
- Fix the INSERT policy that was blocking new employee creation
- Create employee records for existing registered users
- Grant admin access to first user

2. Changes
- Update INSERT policy to allow users to create their own employee record
- Create employee records for existing auth users
- Set first user as admin
*/

-- Fix the INSERT policy
DROP POLICY IF EXISTS "admin_insert_employees" ON employees;
CREATE POLICY "admin_insert_employees" ON employees FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin')
    OR NOT EXISTS (SELECT 1 FROM employees WHERE user_id = auth.uid())
  );

-- Update the update policy to allow users to update their own profile
DROP POLICY IF EXISTS "update_own_profile_or_admin" ON employees;
CREATE POLICY "update_own_profile_or_admin" ON employees FOR UPDATE
  TO authenticated 
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin'))
  WITH CHECK (auth.uid() = user_id OR EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin'));

-- Create employee records for existing users
INSERT INTO employees (user_id, employee_id, first_name, last_name, email, job_title, role, employment_status)
SELECT 
  u.id,
  'EMP' || to_char(ROW_NUMBER() OVER (ORDER BY u.created_at)::int, 'FM00000'),
  COALESCE(u.raw_user_meta_data->>'first_name', 'User'),
  COALESCE(u.raw_user_meta_data->>'last_name', 'Name'),
  u.email,
  'Employee',
  CASE WHEN ROW_NUMBER() OVER (ORDER BY u.created_at) = 1 THEN 'admin' ELSE 'employee' END,
  'active'
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM employees WHERE user_id = u.id);
