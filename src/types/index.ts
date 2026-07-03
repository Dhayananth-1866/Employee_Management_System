import { User } from '@supabase/supabase-js';

export type UserRole = 'admin' | 'employee';
export type EmploymentStatus = 'active' | 'inactive';

export interface Department {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Employee {
  id: string;
  user_id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  department_id: string | null;
  job_title: string;
  salary: number | null;
  date_of_joining: string | null;
  employment_status: EmploymentStatus;
  profile_picture_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
  department?: Department;
}

export interface AuthState {
  user: User | null;
  employee: Employee | null;
  loading: boolean;
  isAdmin: boolean;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export interface PaginationState {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface EmployeeFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  department_id: string;
  job_title: string;
  salary: string;
  date_of_joining: string;
  employment_status: EmploymentStatus;
  role: UserRole;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalDepartments: number;
  recentEmployees: Employee[];
}
