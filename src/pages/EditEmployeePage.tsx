import { useState, FormEvent, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, User, Loader2 } from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Input, Select, Avatar } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import type { Employee, Department } from '../types';

export default function EditEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
    if (id) fetchData(id);
  }, [id]);

  const fetchData = async (empId: string) => {
    const [empRes, deptRes] = await Promise.all([
      supabase.from('employees').select('*, department:departments(*)').eq('id', empId).maybeSingle(),
      supabase.from('departments').select('*').order('name'),
    ]);

    if (empRes.data) {
      setEmployee(empRes.data);
      setFormData({
        first_name: empRes.data.first_name,
        last_name: empRes.data.last_name,
        email: empRes.data.email,
        phone: empRes.data.phone || '',
        department_id: empRes.data.department_id || '',
        job_title: empRes.data.job_title,
        salary: empRes.data.salary?.toString() || '',
        date_of_joining: empRes.data.date_of_joining || '',
        employment_status: empRes.data.employment_status,
        role: empRes.data.role,
      });
    }

    if (deptRes.data) setDepartments(deptRes.data);

    setLoading(false);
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

    if (!validate() || !id) return;

    setSaving(true);

    const salary = formData.salary ? parseFloat(formData.salary) : null;
    const dateOfJoining = formData.date_of_joining || null;
    const departmentId = formData.department_id || null;

    const { error } = await supabase
      .from('employees')
      .update({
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
      })
      .eq('id', id);

    if (error) {
      addToast('error', error.message || 'Failed to update employee');
    } else {
      addToast('success', 'Employee updated successfully!');
      navigate(`/employees/${id}`);
    }

    setSaving(false);
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Edit Employee">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!employee || !isAdmin) {
    return (
      <DashboardLayout title="Edit Employee">
        <Card>
          <div className="text-center py-12">
            <User className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
              {!isAdmin ? 'Access Denied' : 'Employee not found'}
            </h3>
            <p className="text-secondary-500 dark:text-secondary-400 mb-4">
              {!isAdmin
                ? "You don't have permission to edit employees."
                : "The employee you're trying to edit doesn't exist."}
            </p>
            <Button variant="primary" onClick={() => navigate('/employees')}>
              Back to Employees
            </Button>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Edit Employee">
      <div className="flex items-center gap-4 mb-6">
        <Link
          to={`/employees/${id}`}
          className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">
            Edit Employee
          </h2>
          <p className="text-secondary-500 dark:text-secondary-400 mt-1">
            Update the employee's information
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
                error={formErrors.first_name}
                disabled={saving}
              />
              <Input
                label="Last Name"
                value={formData.last_name}
                onChange={e => handleChange('last_name', e.target.value)}
                error={formErrors.last_name}
                disabled={saving}
              />
              <Input
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={e => handleChange('email', e.target.value)}
                error={formErrors.email}
                disabled={saving}
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={e => handleChange('phone', e.target.value)}
                disabled={saving}
              />
            </div>
          </Card>

          <Card className="flex flex-col items-center justify-center">
            <Avatar
              firstName={formData.first_name || 'U'}
              lastName={formData.last_name || ''}
              src={employee.profile_picture_url}
              size="xl"
              className="mb-4"
            />
            <p className="text-lg font-medium text-secondary-900 dark:text-white text-center">
              {formData.first_name} {formData.last_name}
            </p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              {formData.job_title}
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
                disabled={saving}
              />
              <Input
                label="Job Title"
                value={formData.job_title}
                onChange={e => handleChange('job_title', e.target.value)}
                error={formErrors.job_title}
                disabled={saving}
              />
              <Input
                label="Annual Salary (USD)"
                type="number"
                value={formData.salary}
                onChange={e => handleChange('salary', e.target.value)}
                disabled={saving}
              />
              <Input
                label="Date of Joining"
                type="date"
                value={formData.date_of_joining}
                onChange={e => handleChange('date_of_joining', e.target.value)}
                disabled={saving}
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
                disabled={saving}
              />
              <Select
                label="Role"
                value={formData.role}
                onChange={e => handleChange('role', e.target.value)}
                options={[
                  { value: 'employee', label: 'Employee' },
                  { value: 'admin', label: 'Admin' },
                ]}
                disabled={saving}
              />

              <div className="pt-6 border-t border-secondary-100 dark:border-secondary-700">
                <Button
                  type="submit"
                  variant="primary"
                  loading={saving}
                  icon={<Save className="w-4 h-4" />}
                  className="w-full"
                  size="lg"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </DashboardLayout>
  );
}
