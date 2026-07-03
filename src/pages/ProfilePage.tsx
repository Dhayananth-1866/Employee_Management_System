import { useState, FormEvent, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit,
  Mail,
  Phone,
  Building2,
  Calendar,
  BadgeCheck,
  Clock,
  User,
  Save,
  Lock,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Avatar, StatusBadge, Badge, Input } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import { formatDate, formatRelativeTime } from '../lib/utils';
import type { Department } from '../../types';

export default function ProfilePage() {
  const { employee, refreshEmployee } = useAuth();
  const { addToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    department_id: '',
    job_title: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (employee) {
      setFormData({
        first_name: employee.first_name,
        last_name: employee.last_name,
        phone: employee.phone || '',
        department_id: employee.department_id || '',
        job_title: employee.job_title,
      });
    }
    fetchDepartments();
  }, [employee]);

  const fetchDepartments = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    if (data) setDepartments(data);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();

    if (!employee) return;

    setLoading(true);

    const { error } = await supabase
      .from('employees')
      .update({
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone || null,
      })
      .eq('id', employee.id);

    if (error) {
      addToast('error', 'Failed to update profile');
    } else {
      addToast('success', 'Profile updated successfully');
      setEditing(false);
      refreshEmployee();
    }

    setLoading(false);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 6) {
      addToast('error', 'Password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      addToast('error', 'Passwords do not match');
      return;
    }

    setChangingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password: passwordData.newPassword,
    });

    if (error) {
      addToast('error', error.message || 'Failed to change password');
    } else {
      addToast('success', 'Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }

    setChangingPassword(false);
  };

  if (!employee) {
    return (
      <DashboardLayout title="My Profile">
        <Card>
          <div className="text-center py-12">
            <User className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">Profile not found</h3>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Profile">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">My Profile</h2>
        <p className="text-secondary-500 dark:text-secondary-400 mt-1">
          View and manage your personal information
        </p>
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
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300 justify-center">
                <BadgeCheck className="w-4 h-4" />
                <span className="text-sm font-mono">{employee.employee_id}</span>
              </div>
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300 justify-center">
                <Building2 className="w-4 h-4" />
                <span className="text-sm">{employee.department?.name || 'No Department'}</span>
              </div>
              <div className="flex items-center gap-3 text-secondary-600 dark:text-secondary-300 justify-center">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Joined {formatDate(employee.date_of_joining) || 'N/A'}</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <CardTitle>Personal Information</CardTitle>
              {!editing && (
                <Button variant="secondary" icon={<Edit className="w-4 h-4" />} onClick={() => setEditing(true)}>
                  Edit
                </Button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    value={formData.first_name}
                    onChange={e => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                    disabled={loading}
                  />
                  <Input
                    label="Last Name"
                    value={formData.last_name}
                    onChange={e => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                    disabled={loading}
                  />
                </div>
                <Input
                  label="Phone Number"
                  value={formData.phone}
                  onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  disabled={loading}
                />
                <Input
                  label="Email Address"
                  value={employee.email}
                  disabled
                  className="opacity-60"
                />
                <div className="flex gap-3 pt-4">
                  <Button type="submit" variant="primary" loading={loading} icon={<Save className="w-4 h-4" />}>
                    Save Changes
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => setEditing(false)} disabled={loading}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">Full Name</p>
                    <p className="font-medium text-secondary-900 dark:text-white">
                      {employee.first_name} {employee.last_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-success-600" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">Email Address</p>
                    <p className="font-medium text-secondary-900 dark:text-white">{employee.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-warning-100 dark:bg-warning-900/30 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">Phone Number</p>
                    <p className="font-medium text-secondary-900 dark:text-white">
                      {employee.phone || 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-secondary-50 dark:bg-secondary-700/50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-error-100 dark:bg-error-900/30 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-error-600" />
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">Last Updated</p>
                    <p className="font-medium text-secondary-900 dark:text-white">
                      {formatRelativeTime(employee.updated_at)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <Card>
            <CardTitle className="mb-6">Change Password</CardTitle>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                value={passwordData.currentPassword}
                onChange={e => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                placeholder="Enter current password"
                icon={<Lock className="w-5 h-5" />}
                disabled={changingPassword}
              />
              <Input
                label="New Password"
                type="password"
                value={passwordData.newPassword}
                onChange={e => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                placeholder="Enter new password"
                icon={<Lock className="w-5 h-5" />}
                disabled={changingPassword}
              />
              <Input
                label="Confirm New Password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={e => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                placeholder="Confirm new password"
                icon={<Lock className="w-5 h-5" />}
                disabled={changingPassword}
              />
              <Button type="submit" variant="primary" loading={changingPassword} className="mt-4">
                Update Password
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
