/*
# Seed Sample Employee Data

1. Purpose
- Add realistic sample employee data to demonstrate the interface
- Create sample employees without user accounts (can be claimed later)
- Distribute employees across departments

2. Sample Data
- 25 sample employees
- Mix of active and inactive status
- Various job titles and salary ranges
- Distributed across all departments

3. Notes
- user_id is left NULL since users haven't registered yet
- Admin users can manage these records
- New users can be linked to these records when they register
*/

INSERT INTO employees (employee_id, first_name, last_name, email, phone, department_id, job_title, salary, date_of_joining, employment_status, role) 
SELECT 
  emp.employee_id::text,
  emp.first_name::text,
  emp.last_name::text,
  emp.email::text,
  emp.phone::text,
  d.id,
  emp.job_title::text,
  emp.salary::numeric(12,2),
  emp.date_of_joining::date,
  emp.employment_status::text,
  emp.role::text
FROM (VALUES
  -- Engineering
  ('EMP10001', 'Michael', 'Johnson', 'michael.johnson@company.com', '+1 (555) 123-4567', 'Engineering', 'Senior Software Engineer', 125000.00, '2020-01-15'::date, 'active', 'admin'),
  ('EMP10002', 'Sarah', 'Williams', 'sarah.williams@company.com', '+1 (555) 234-5678', 'Engineering', 'Software Engineer', 95000.00, '2021-03-20'::date, 'active', 'employee'),
  ('EMP10003', 'David', 'Brown', 'david.brown@company.com', '+1 (555) 345-6789', 'Engineering', 'Tech Lead', 135000.00, '2019-06-10'::date, 'active', 'employee'),
  ('EMP10004', 'Emily', 'Davis', 'emily.davis@company.com', '+1 (555) 456-7890', 'Engineering', 'DevOps Engineer', 110000.00, '2021-08-05'::date, 'active', 'employee'),
  ('EMP10005', 'James', 'Miller', 'james.miller@company.com', '+1 (555) 567-8901', 'Engineering', 'Software Engineer', 92000.00, '2022-01-10'::date, 'active', 'employee'),
  -- Marketing
  ('EMP10006', 'Jennifer', 'Wilson', 'jennifer.wilson@company.com', '+1 (555) 678-9012', 'Marketing', 'Marketing Manager', 105000.00, '2019-09-15'::date, 'active', 'employee'),
  ('EMP10007', 'Robert', 'Taylor', 'robert.taylor@company.com', '+1 (555) 789-0123', 'Marketing', 'Digital Marketing Specialist', 75000.00, '2021-04-20'::date, 'active', 'employee'),
  ('EMP10008', 'Lisa', 'Anderson', 'lisa.anderson@company.com', '+1 (555) 890-1234', 'Marketing', 'Content Writer', 65000.00, '2022-06-12'::date, 'active', 'employee'),
  ('EMP10009', 'Thomas', 'Martinez', 'thomas.martinez@company.com', '+1 (555) 901-2345', 'Marketing', 'SEO Specialist', 70000.00, '2021-11-28'::date, 'inactive', 'employee'),
  -- Sales
  ('EMP10010', 'Jessica', 'Garcia', 'jessica.garcia@company.com', '+1 (555) 012-3456', 'Sales', 'Sales Manager', 115000.00, '2018-05-20'::date, 'active', 'employee'),
  ('EMP10011', 'William', 'Rodriguez', 'william.rodriguez@company.com', '+1 (555) 123-4568', 'Sales', 'Senior Sales Executive', 85000.00, '2020-07-15'::date, 'active', 'employee'),
  ('EMP10012', 'Amanda', 'Lopez', 'amanda.lopez@company.com', '+1 (555) 234-5679', 'Sales', 'Sales Executive', 65000.00, '2023-02-01'::date, 'active', 'employee'),
  ('EMP10013', 'Christopher', 'Hernandez', 'christopher.hernandez@company.com', '+1 (555) 345-6780', 'Sales', 'Account Manager', 90000.00, '2019-12-03'::date, 'active', 'employee'),
  ('EMP10014', 'Michelle', 'Young', 'michelle.young@company.com', '+1 (555) 456-7891', 'Sales', 'Sales Executive', 62000.00, '2023-05-15'::date, 'active', 'employee'),
  -- HR
  ('EMP10015', 'Richard', 'Hall', 'richard.hall@company.com', '+1 (555) 567-8902', 'Human Resources', 'HR Manager', 98000.00, '2017-08-22'::date, 'active', 'employee'),
  ('EMP10016', 'Nancy', 'Allen', 'nancy.allen@company.com', '+1 (555) 678-9013', 'Human Resources', 'HR Specialist', 72000.00, '2020-10-10'::date, 'active', 'employee'),
  ('EMP10017', 'Kevin', 'King', 'kevin.king@company.com', '+1 (555) 789-0124', 'Human Resources', 'Recruiter', 68000.00, '2022-04-18'::date, 'active', 'employee'),
  -- Finance
  ('EMP10018', 'Susan', 'Wright', 'susan.wright@company.com', '+1 (555) 890-1235', 'Finance', 'Finance Manager', 120000.00, '2016-03-25'::date, 'active', 'employee'),
  ('EMP10019', 'Daniel', 'Green', 'daniel.green@company.com', '+1 (555) 901-2346', 'Finance', 'Senior Accountant', 88000.00, '2019-11-08'::date, 'active', 'employee'),
  ('EMP10020', 'Barbara', 'Adams', 'barbara.adams@company.com', '+1 (555) 012-3457', 'Finance', 'Accountant', 72000.00, '2021-07-22'::date, 'active', 'employee'),
  ('EMP10021', 'Joseph', 'Baker', 'joseph.baker@company.com', '+1 (555) 123-4569', 'Finance', 'Financial Analyst', 78000.00, '2020-09-14'::date, 'active', 'employee'),
  -- Operations
  ('EMP10022', 'Karen', 'Nelson', 'karen.nelson@company.com', '+1 (555) 234-5680', 'Operations', 'Operations Manager', 112000.00, '2018-02-12'::date, 'active', 'employee'),
  ('EMP10023', 'Mark', 'Clark', 'mark.clark@company.com', '+1 (555) 345-6781', 'Operations', 'Operations Analyst', 75000.00, '2021-12-01'::date, 'active', 'employee'),
  ('EMP10024', 'Linda', 'Robinson', 'linda.robinson@company.com', '+1 (555) 456-7892', 'Operations', 'Project Coordinator', 68000.00, '2022-08-20'::date, 'active', 'employee'),
  ('EMP10025', 'Steven', 'Scott', 'steven.scott@company.com', '+1 (555) 567-8903', 'Operations', 'Administrative Assistant', 55000.00, '2023-01-05'::date, 'inactive', 'employee')
) AS emp(employee_id, first_name, last_name, email, phone, department_name, job_title, salary, date_of_joining, employment_status, role)
JOIN departments d ON d.name = emp.department_name
ON CONFLICT (employee_id) DO NOTHING;
