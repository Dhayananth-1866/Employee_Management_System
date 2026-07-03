import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  Building2,
  Calendar,
  DollarSign,
  BadgeCheck,
  User,
  Clock,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Avatar, StatusBadge, Badge, ConfirmModal } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import { formatDate, formatCurrency, formatRelativeTime } from '../lib/utils';
import type { Employee } from '../types';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) fetchEmployee(id);
  }, [id]);

  const fetchEmployee = async (empId: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('employees')
      .select('*, department:departments(*)')
      .eq('id', empId)
      .maybeSingle();

    if (data) setEmployee(data);
    if (error) addToast('error', 'Failed to load employee');

    setLoading(false);
  };

  const handleDelete = async () => {
    if (!employee) return;

    setDeleting(true);

    const { error } = await supabase.from('employees').delete().eq('id', employee.id);

    if (error) {
      addToast('error', 'Failed to delete employee');
    } else {
      addToast('success', 'Employee deleted successfully');
      navigate('/employees');
    }

    setDeleting(false);
    setDeleteModalOpen(false);
  };

  if (loading) {
    return (
      <DashboardLayout title="Employee Details">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </DashboardLayout>
    );
  }

  if (!employee) {
    return (
      <DashboardLayout title="Employee Details">
        <Card>
          <div className="text-center py-12">
            <User className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Employee not found</h3>
            <p className="text-secondary-500 dark:text-secondary-400 mb-4">
              The employee you're looking for doesn't exist or has been removed.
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
    <DashboardLayout title="Employee Details">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">
            {employee.first_name} {employee.last_name}
          </h2>
          <p className="text-secondary-500 dark:text-secondary-400">
            {employee.job_title} - {employee.department?.name || 'No Department'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Link to={`/employees/${employee.id}/edit`}>
              <Button variant="secondary" icon={<Edit className="w-4 h-4" />}>
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={() => setDeleteModalOpen(true)}
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <div className="text-center">
            <Avatar
              firstName={employee.first_name}
              lastName={employee.last_name}
              src={employee.profile_picture_url}
              size="xl"
              className="mx-auto mb-4"
            />
            <h3 className="text-xl font-bold text-secondary-900 dark:text-white">
              {employee.first_name} {employee.last_name}
            </h3>
            <p className="text-secondary-500 dark:text-secondary-400 mb-3">{employee.job_title}</p>
            <div className="flex items-center justify-center gap-2 mb-4">
              <StatusBadge status={employee.employment_status} />
              <Badge variant={employee.role === 'admin' ? 'info' : 'default'}>
                {employee.role.charAt(0).toUpperCase() + employee.role.slice(1)}
              </Badge>
            </div>
            <div className="border-t border-secondary-100 dark:border-secondary-700 pt-4 space-y-3">
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{employee.email}</span>
              </div>
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300">
                <Phone className="w-4 h-4" />
                <span className="text-sm">{employee.phone || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300">
                <BadgeIcon className="w-4 h-4" />
                <span className="text-sm font-mono">{employee.employee_id}</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardTitle className="mb-4">Employment Details</CardTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Department</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {employee.department?.name || 'Not assigned'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                  <BadgeCheck className="w-5 h-5 text-success-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Job Title</p>
                  <p className="font-medium text-secondary-900 dark:text-white">{employee.job_title}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-warning-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Annual Salary</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {formatCurrency(employee.salary) || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-error-100 dark:bg-error-900/30 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-error-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Date of Joining</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {formatDate(employee.date_of_joining) || 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-4">System Information</CardTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-secondary-200 dark:bg-secondary-700 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-secondary-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Created</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {formatRelativeTime(employee.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-secondary-200 dark:bg-secondary-700 flex items-center justify-center flex-shrink-0">
                  <Edit className="w-5 h-5 text-secondary-600" />
                </div>
                <div>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400">Last Updated</p>
                  <p className="font-medium text-secondary-900 dark:text-white">
                    {formatRelativeTime(employee.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete ${employee.first_name} ${employee.last_name}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </DashboardLayout>
  );
}
