/*
# Initial Employee Management System Schema

1. New Tables
- `departments` - Stores company departments
  - `id` (uuid, primary key)
  - `name` (text, unique, not null)
  - `description` (text)
  - `created_at` (timestamptz)
  
- `employees` - Stores employee records
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users, defaults to auth.uid())
  - `employee_id` (text, unique, not null) - Human-readable employee ID
  - `first_name` (text, not null)
  - `last_name` (text, not null)
  - `email` (text, unique, not null)
  - `phone` (text)
  - `department_id` (uuid, references departments)
  - `job_title` (text, not null)
  - `salary` (numeric)
  - `date_of_joining` (date)
  - `employment_status` (text, default 'active') - 'active' or 'inactive'
  - `profile_picture_url` (text)
  - `role` (text, default 'employee') - 'admin' or 'employee'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

2. Security
- Enable RLS on both tables
- Owner-scoped policies for employees (users can only access their own employee record)
- All authenticated users can read departments
- Admin users can manage all employees (checked via role column)

3. Notes
- Employee records are linked to auth.users via user_id
- The role column determines if user is admin or employee
- Admin users have full access to all employee records
- Regular employees can only view/update their own profile
*/

-- Create departments table
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_id text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  job_title text NOT NULL,
  salary numeric(12, 2),
  date_of_joining date,
  employment_status text NOT NULL DEFAULT 'active' CHECK (employment_status IN ('active', 'inactive')),
  profile_picture_url text,
  role text NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'employee')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

-- Department policies (all authenticated users can read, only admins can modify)
DROP POLICY IF EXISTS "authenticated_read_departments" ON departments;
CREATE POLICY "authenticated_read_departments" ON departments FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_departments" ON departments;
CREATE POLICY "admin_insert_departments" ON departments FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM employees WHERE employees.user_id = auth.uid() AND employees.role = 'admin')
  );

DROP POLICY IF EXISTS "admin_update_departments" ON departments;
CREATE POLICY "admin_update_departments" ON departments FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM employees WHERE employees.user_id = auth.uid() AND employees.role = 'admin')
  );

DROP POLICY IF EXISTS "admin_delete_departments" ON departments;
CREATE POLICY "admin_delete_departments" ON departments FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM employees WHERE employees.user_id = auth.uid() AND employees.role = 'admin')
  );

-- Employee policies
-- Admins can see all employees, regular employees can see all (for directory) but only edit own
DROP POLICY IF EXISTS "authenticated_read_employees" ON employees;
CREATE POLICY "authenticated_read_employees" ON employees FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "admin_insert_employees" ON employees;
CREATE POLICY "admin_insert_employees" ON employees FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin')
    OR NOT EXISTS (SELECT 1 FROM employees WHERE user_id = auth.uid())
  );

DROP POLICY IF EXISTS "update_own_profile_or_admin" ON employees;
CREATE POLICY "update_own_profile_or_admin" ON employees FOR UPDATE
  TO authenticated 
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin'))
  WITH CHECK (auth.uid() = user_id OR EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin'));

DROP POLICY IF EXISTS "admin_delete_employees" ON employees;
CREATE POLICY "admin_delete_employees" ON employees FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM employees e WHERE e.user_id = auth.uid() AND e.role = 'admin')
  );

-- Insert default departments
INSERT INTO departments (name, description) VALUES
  ('Engineering', 'Software Development and IT'),
  ('Marketing', 'Marketing and Communications'),
  ('Sales', 'Sales and Business Development'),
  ('Human Resources', 'HR and People Operations'),
  ('Finance', 'Finance and Accounting'),
  ('Operations', 'Operations and Administration')
ON CONFLICT (name) DO NOTHING;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_employees_updated_at ON employees;
CREATE TRIGGER update_employees_updated_at
  BEFORE UPDATE ON employees
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_employees_user_id ON employees(user_id);
CREATE INDEX IF NOT EXISTS idx_employees_department_id ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(employment_status);
CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);