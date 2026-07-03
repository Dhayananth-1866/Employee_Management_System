import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  FileText,
  CalendarDays,
  CheckSquare,
  Bell,
  ArrowRight,
  TrendingUp,
  Award,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Avatar, StatusBadge } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import type { Employee } from '../types';

interface LeaveBalance {
  type: string;
  total: number;
  used: number;
  color: string;
}

interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'late' | 'leave';
}

const leaveBalances: LeaveBalance[] = [
  { type: 'Annual Leave', total: 20, used: 5, color: 'bg-primary-500' },
  { type: 'Sick Leave', total: 10, used: 2, color: 'bg-success-500' },
  { type: 'Personal Leave', total: 5, used: 1, color: 'bg-warning-500' },
];

const recentActivities = [
  { id: 1, action: 'Profile updated successfully', time: '2 hours ago', icon: FileText },
  { id: 2, action: 'Leave request approved', time: '1 day ago', icon: CheckSquare },
  { id: 3, action: 'Attendance marked', time: '2 days ago', icon: Clock },
  { id: 4, action: 'New announcement received', time: '3 days ago', icon: Bell },
];

export default function EmployeeDashboardPage() {
  const { employee, isAdmin } = useAuth();
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    if (isAdmin) return;

    const fetchRecentEmployees = async () => {
      const { data } = await supabase
        .from('employees')
        .select('*, department:departments(*)')
        .eq('employment_status', 'active')
        .limit(4);

      if (data) setRecentEmployees(data);
    };

    fetchRecentEmployees();
  }, [isAdmin]);

  if (isAdmin) {
    window.location.href = '/dashboard/admin';
    return null;
  }

  const attendancePercentage = 95;
  const leavePercentage = Math.round(((leaveBalances[0].total - leaveBalances[0].used) / leaveBalances[0].total) * 100);

  return (
    <DashboardLayout title="Dashboard">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-white mb-1">
          Welcome back, {employee?.first_name}
        </h2>
        <p className="text-secondary-500 dark:text-secondary-400">
          Here's your work summary for today.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-4 mb-6">
            <Avatar
              firstName={employee?.first_name || 'U'}
              lastName={employee?.last_name || ''}
              src={employee?.profile_picture_url}
              size="xl"
            />
            <div>
              <h3 className="text-xl font-bold text-secondary-900 dark:text-white">
                {employee?.first_name} {employee?.last_name}
              </h3>
              <p className="text-secondary-500 dark:text-secondary-400">{employee?.job_title}</p>
              <div className="flex items-center gap-3 mt-2">
                <StatusBadge status={employee?.employment_status || 'active'} />
                <span className="text-sm text-secondary-500 dark:text-secondary-400">
                  {employee?.department?.name || 'No Department'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Employee ID</p>
              <p className="text-lg font-semibold text-secondary-900 dark:text-white mt-1">
                {employee?.employee_id}
              </p>
            </div>
            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Join Date</p>
              <p className="text-lg font-semibold text-secondary-900 dark:text-white mt-1">
                {formatDate(employee?.date_of_joining) || '-'}
              </p>
            </div>
            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Email</p>
              <p className="text-sm font-semibold text-secondary-900 dark:text-white mt-1 truncate">
                {employee?.email}
              </p>
            </div>
            <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">Phone</p>
              <p className="text-lg font-semibold text-secondary-900 dark:text-white mt-1">
                {employee?.phone || '-'}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Quick Actions</CardTitle>
          </div>
          <div className="space-y-3">
            <Link to="/profile">
              <Button variant="secondary" className="w-full justify-start" icon={<FileText className="w-4 h-4" />}>
                View Profile
              </Button>
            </Link>
            <Button variant="secondary" className="w-full justify-start" icon={<CalendarDays className="w-4 h-4" />}>
              Request Leave
            </Button>
            <Button variant="secondary" className="w-full justify-start" icon={<Clock className="w-4 h-4" />}>
              View Attendance
            </Button>
            <Link to="/settings">
              <Button variant="secondary" className="w-full justify-start" icon={<FileText className="w-4 h-4" />}>
                Account Settings
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardTitle className="mb-4">Leave Balance</CardTitle>
          <div className="space-y-4">
            {leaveBalances.map(leave => (
              <div key={leave.type}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-secondary-600 dark:text-secondary-300">{leave.type}</span>
                  <span className="text-sm font-medium text-secondary-900 dark:text-white">
                    {leave.used} / {leave.total} days
                  </span>
                </div>
                <div className="w-full h-2 bg-secondary-100 dark:bg-secondary-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${leave.color} rounded-full transition-all duration-500`}
                    style={{ width: `${(leave.used / leave.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-secondary-100 dark:border-secondary-700">
            <div className="flex items-center gap-2 text-success-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">{leavePercentage}% annual leave remaining</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle className="mb-4">Attendance Overview</CardTitle>
          <div className="flex items-center justify-center mb-6">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  className="stroke-secondary-100 dark:stroke-secondary-700"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  className="stroke-success-500"
                  strokeWidth="12"
                  strokeDasharray={`${(attendancePercentage / 100) * 352} 352`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-secondary-900 dark:text-white">
                  {attendancePercentage}%
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white">21</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">Present</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white">1</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">Absent</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary-900 dark:text-white">2</p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">Late</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-secondary-100 dark:border-secondary-700">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-warning-500" />
              <span className="text-sm text-secondary-600 dark:text-secondary-300">
                Great attendance this month!
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Recent Activity</CardTitle>
          </div>
          <div className="space-y-3">
            {recentActivities.map(activity => (
              <div
                key={activity.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50"
              >
                <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                  <activity.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-secondary-900 dark:text-white">
                    {activity.action}
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Team Members</CardTitle>
            <Link to="/employees" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {recentEmployees.map(emp => (
              <Link
                key={emp.id}
                to={`/employees/${emp.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
              >
                <Avatar
                  firstName={emp.first_name}
                  lastName={emp.last_name}
                  src={emp.profile_picture_url}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="font-medium text-secondary-900 dark:text-white truncate text-sm">
                    {emp.first_name} {emp.last_name}
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400 truncate">
                    {emp.job_title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
