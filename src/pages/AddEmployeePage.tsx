import { useState, FormEvent, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Input, Select, Avatar } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import { generateEmployeeId } from '../lib/utils';
import type { Department } from '../types';

export default function AddEmployeePage() {
  const { isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department_id: '',
    job_title: '',
    salary: '',
    date_of_joining: '',
    employment_status: 'active' as 'active' | 'inactive',
    role: 'employee' as 'admin' | 'employee',
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    if (data) setDepartments(data);
  };

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!formData.first_name.trim()) errors.first_name = 'First name is required';
    if (!formData.last_name.trim()) errors.last_name = 'Last name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }
    if (!formData.job_title.trim()) errors.job_title = 'Job title is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    const employeeId = generateEmployeeId();
    const salary = formData.salary ? parseFloat(formData.salary) : null;
    const dateOfJoining = formData.date_of_joining || null;
    const departmentId = formData.department_id || null;

    const { error: empError } = await supabase.from('employees').insert({
      employee_id: employeeId,
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone || null,
      department_id: departmentId,
      job_title: formData.job_title,
      salary,
      date_of_joining: dateOfJoining,
      employment_status: formData.employment_status,
      role: formData.role,
    });

    if (empError) {
      addToast('error', empError.message || 'Failed to add employee');
    } else {
      addToast('success', 'Employee added successfully!');
      navigate('/employees');
    }

    setLoading(false);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (!isAdmin) {
    return (
      <DashboardLayout title="Add Employee">
        <Card>
          <div className="text-center py-12">
            <UserPlus className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Access Denied</h3>
            <p className="text-secondary-500 dark:text-secondary-400 mb-4">
              You don't have permission to access this page.
            </p>
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Add Employee">
      <div className="flex items-center gap-4 mb-6">
        <Link
          to="/employees"
          className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">Add New Employee</h2>
          <p className="text-secondary-500 dark:text-secondary-400 mt-1">
            Fill in the details to add a new employee record
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardTitle className="mb-6">Personal Information</CardTitle>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="First Name"
                value={formData.first_name}
                onChange={e => handleChange('first_name', e.target.value)}
                placeholder="Enter first name"
                error={formErrors.first_name}
                disabled={loading}
              />
              <Input
                label="Last Name"
                value={formData.last_name}
                onChange={e => handleChange('last_name', e.target.value)}
                placeholder="Enter last name"
                error={formErrors.last_name}
                disabled={loading}
              />
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={e => handleChange('email', e.target.value)}
                placeholder="employee@company.com"
                error={formErrors.email}
                disabled={loading}
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={e => handleChange('phone', e.target.value)}
                placeholder="+1 (555) 000-0000"
                disabled={loading}
              />
            </div>
          </Card>

          <Card className="flex flex-col items-center justify-center">
            <Avatar
              firstName={formData.first_name || 'U'}
              lastName={formData.last_name || ''}
              size="xl"
              className="mb-4"
            />
            <p className="text-sm text-secondary-500 dark:text-secondary-400 text-center">
              Profile picture will be auto-generated based on initials
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card>
            <CardTitle className="mb-6">Employment Details</CardTitle>

            <div className="space-y-4">
              <Select
                label="Department"
                value={formData.department_id}
                onChange={e => handleChange('department_id', e.target.value)}
                options={[
                  { value: '', label: 'Select department' },
                  ...departments.map(d => ({ value: d.id, label: d.name })),
                ]}
                disabled={loading}
              />
              <Input
                label="Job Title"
                value={formData.job_title}
                onChange={e => handleChange('job_title', e.target.value)}
                placeholder="e.g. Software Engineer"
                error={formErrors.job_title}
                disabled={loading}
              />
              <Input
                label="Annual Salary (USD)"
                type="number"
                value={formData.salary}
                onChange={e => handleChange('salary', e.target.value)}
                placeholder="e.g. 75000"
                disabled={loading}
              />
              <Input
                label="Date of Joining"
                type="date"
                value={formData.date_of_joining}
                onChange={e => handleChange('date_of_joining', e.target.value)}
                disabled={loading}
              />
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-6">Account Settings</CardTitle>

            <div className="space-y-4">
              <Select
                label="Employment Status"
                value={formData.employment_status}
                onChange={e => handleChange('employment_status', e.target.value)}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                ]}
                disabled={loading}
              />
              <Select
                label="Role"
                value={formData.role}
                onChange={e => handleChange('role', e.target.value)}
                options={[
                  { value: 'employee', label: 'Employee' },
                  { value: 'admin', label: 'Admin' },
                ]}
                disabled={loading}
              />

              <div className="pt-6 border-t border-secondary-100 dark:border-secondary-700">
                <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-4">
                  The employee will need to create their own account through the registration page
                  using this email address.
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  icon={<Save className="w-4 h-4" />}
                  className="w-full"
                  size="lg"
                >
                  Add Employee
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </DashboardLayout>
  );
}
