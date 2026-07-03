import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserX,
  Building2,
  UserPlus,
  TrendingUp,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, CardTitle, Button, Avatar, StatusBadge, SearchInput, Select, EmptyState } from '../components/ui';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TablePagination } from '../components/ui/Table';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import { formatDate, formatCurrency } from '../lib/utils';
import type { Employee, Department, DashboardStats } from '../types';
import { Users as UsersIcon } from 'lucide-react';

function StatCard({
  icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  trend?: string;
  color: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-secondary-500 dark:text-secondary-400">{label}</p>
          <p className="text-3xl font-bold text-secondary-900 dark:text-white mt-1">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-success-600 text-sm">
              <TrendingUp className="w-4 h-4" />
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { employee } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    totalDepartments: 0,
    recentEmployees: [],
  });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [empRes, deptRes, activeRes, inactiveRes] = await Promise.all([
      supabase
        .from('employees')
        .select('*, department:departments(*)')
        .order('created_at', { ascending: false }),
      supabase.from('departments').select('*'),
      supabase.from('employees').select('id', { count: 'exact' }).eq('employment_status', 'active'),
      supabase.from('employees').select('id', { count: 'exact' }).eq('employment_status', 'inactive'),
    ]);

    if (empRes.data) {
      setEmployees(empRes.data);
      setStats(prev => ({
        ...prev,
        totalEmployees: empRes.data.length,
        activeEmployees: empRes.data.filter(e => e.employment_status === 'active').length,
        inactiveEmployees: empRes.data.filter(e => e.employment_status === 'inactive').length,
        recentEmployees: empRes.data.slice(0, 5),
      }));
    }

    if (deptRes.data) {
      setDepartments(deptRes.data);
      setStats(prev => ({
        ...prev,
        totalDepartments: deptRes.data.length,
      }));
    }

    setLoading(false);
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch =
      searchTerm === '' ||
      emp.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || emp.employment_status === statusFilter;
    const matchesDepartment =
      departmentFilter === 'all' || emp.department_id === departmentFilter;

    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-white mb-1">
          Welcome back, {employee?.first_name}
        </h2>
        <p className="text-secondary-500 dark:text-secondary-400">
          Here's what's happening with your team today.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<Users className="w-6 h-6 text-white" />}
          label="Total Employees"
          value={stats.totalEmployees}
          trend="+12% from last month"
          color="bg-primary-500"
        />
        <StatCard
          icon={<UserCheck className="w-6 h-6 text-white" />}
          label="Active Employees"
          value={stats.activeEmployees}
          color="bg-success-500"
        />
        <StatCard
          icon={<UserX className="w-6 h-6 text-white" />}
          label="Inactive Employees"
          value={stats.inactiveEmployees}
          color="bg-error-500"
        />
        <StatCard
          icon={<Building2 className="w-6 h-6 text-white" />}
          label="Departments"
          value={stats.totalDepartments}
          color="bg-warning-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Quick Actions</CardTitle>
          </div>
          <div className="space-y-3">
            <Link to="/employees/add">
              <Button variant="primary" className="w-full" icon={<UserPlus className="w-4 h-4" />}>
                Add New Employee
              </Button>
            </Link>
            <Link to="/employees">
              <Button variant="secondary" className="w-full" icon={<Users className="w-4 h-4" />}>
                View All Employees
              </Button>
            </Link>
            <Link to="/departments">
              <Button variant="secondary" className="w-full" icon={<Building2 className="w-4 h-4" />}>
                Manage Departments
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Recent Employees</CardTitle>
            <Link to="/employees" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {stats.recentEmployees.length > 0 ? (
            <div className="space-y-3">
              {stats.recentEmployees.map(emp => (
                <Link
                  key={emp.id}
                  to={`/employees/${emp.id}`}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors"
                >
                  <Avatar
                    firstName={emp.first_name}
                    lastName={emp.last_name}
                    src={emp.profile_picture_url}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-secondary-900 dark:text-white truncate">
                      {emp.first_name} {emp.last_name}
                    </p>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                      {emp.job_title}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={emp.employment_status} />
                    <p className="text-xs text-secondary-400 dark:text-secondary-500 mt-1">
                      {formatDate(emp.created_at)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<UsersIcon className="w-8 h-8" />}
              title="No employees yet"
              description="Add your first employee to get started"
              action={
                <Link to="/employees/add">
                  <Button variant="primary" size="sm">
                    Add Employee
                  </Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <CardTitle>Employee Directory</CardTitle>
          <div className="flex flex-col sm:flex-row gap-3">
            <SearchInput
              value={searchTerm}
              onChange={value => {
                setSearchTerm(value);
                setCurrentPage(1);
              }}
              placeholder="Search employees..."
              className="w-full sm:w-64"
            />
            <Select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
              className="w-full sm:w-40"
            />
            <Select
              value={departmentFilter}
              onChange={e => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: 'All Departments' },
                ...departments.map(d => ({ value: d.id, label: d.name })),
              ]}
              className="w-full sm:w-44"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        ) : paginatedEmployees.length > 0 ? (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEmployees.map(emp => (
                  <TableRow key={emp.id} onClick={() => window.location.href = `/employees/${emp.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar
                          firstName={emp.first_name}
                          lastName={emp.last_name}
                          src={emp.profile_picture_url}
                          size="sm"
                        />
                        <div>
                          <p className="font-medium text-secondary-900 dark:text-white">
                            {emp.first_name} {emp.last_name}
                          </p>
                          <p className="text-xs text-secondary-500 dark:text-secondary-400">{emp.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {emp.employee_id}
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {emp.department?.name || '-'}
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {emp.job_title}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={emp.employment_status} />
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {formatDate(emp.date_of_joining)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredEmployees.length}
            />
          </>
        ) : (
          <EmptyState
            icon={<UsersIcon className="w-8 h-8" />}
            title="No employees found"
            description={
              searchTerm || statusFilter !== 'all' || departmentFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Add your first employee to get started'
            }
          />
        )}
      </Card>
    </DashboardLayout>
  );
}
