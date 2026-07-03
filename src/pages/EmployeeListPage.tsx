import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Users, Filter, Download } from 'lucide-react';
import { DashboardLayout } from '../components/layout';
import { Card, Button, Avatar, StatusBadge, SearchInput, Select, EmptyState } from '../components/ui';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TablePagination } from '../components/ui/Table';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { supabase } from '../lib/supabase';
import { formatCurrency, formatDate } from '../lib/utils';
import type { Employee, Department } from '../../types';

export default function EmployeeListPage() {
  const { isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const [empRes, deptRes] = await Promise.all([
      supabase
        .from('employees')
        .select('*, department:departments(*)')
        .order('created_at', { ascending: false }),
      supabase.from('departments').select('*'),
    ]);

    if (empRes.data) setEmployees(empRes.data);
    if (deptRes.data) setDepartments(deptRes.data);

    setLoading(false);
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch =
      searchTerm === '' ||
      emp.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.job_title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || emp.employment_status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || emp.department_id === departmentFilter;
    const matchesRole = roleFilter === 'all' || emp.role === roleFilter;

    return matchesSearch && matchesStatus && matchesDepartment && matchesRole;
  });

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (!isAdmin) {
    return (
      <DashboardLayout title="Employees">
        <Card>
          <EmptyState
            icon={<Users className="w-8 h-8" />}
            title="Access Denied"
            description="You don't have permission to view this page"
          />
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Employees">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">Employees</h2>
          <p className="text-secondary-500 dark:text-secondary-400 mt-1">
            Manage and view all employee records
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" icon={<Download className="w-4 h-4" />}>
            Export
          </Button>
          <Link to="/employees/add">
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Add Employee
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-secondary-600 dark:text-secondary-400">
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filters</span>
          </div>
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
              className="w-full sm:w-36"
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
              className="w-full sm:w-40"
            />
            <Select
              value={roleFilter}
              onChange={e => {
                setRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              options={[
                { value: 'all', label: 'All Roles' },
                { value: 'admin', label: 'Admin' },
                { value: 'employee', label: 'Employee' },
              ]}
              className="w-full sm:w-32"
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
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Job Title</TableHead>
                  <TableHead>Salary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEmployees.map(emp => (
                  <TableRow key={emp.id} onClick={() => navigate(`/employees/${emp.id}`)}>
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
                    <TableCell className="text-secondary-600 dark:text-secondary-300 font-mono text-sm">
                      {emp.employee_id}
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {emp.department?.name || '-'}
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {emp.job_title}
                    </TableCell>
                    <TableCell className="text-secondary-600 dark:text-secondary-300">
                      {formatCurrency(emp.salary)}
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
            icon={<Users className="w-8 h-8" />}
            title="No employees found"
            description={
              searchTerm || statusFilter !== 'all' || departmentFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Add your first employee to get started'
            }
            action={
              <Link to="/employees/add">
                <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
                  Add Employee
                </Button>
              </Link>
            }
          />
        )}
      </Card>
    </DashboardLayout>
  );
}
