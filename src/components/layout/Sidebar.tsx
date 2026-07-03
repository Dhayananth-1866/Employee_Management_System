import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Settings,
  LogOut,
  ChevronLeft,
  User,
  Briefcase,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../ui/Avatar';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const adminLinks: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Employees', path: '/employees', icon: <Users className="w-5 h-5" /> },
  { label: 'Add Employee', path: '/employees/add', icon: <UserPlus className="w-5 h-5" /> },
  { label: 'Departments', path: '/departments', icon: <Briefcase className="w-5 h-5" /> },
];

const employeeLinks: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'My Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { isAdmin, employee, signOut } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = isAdmin ? adminLinks : employeeLinks;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-secondary-900/50 dark:bg-secondary-900/75 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 h-full bg-white dark:bg-secondary-800 border-r border-secondary-100 dark:border-secondary-700 z-50 transition-all duration-300',
          isCollapsed ? 'w-20' : 'w-64',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between h-16 px-4 border-b border-secondary-100 dark:border-secondary-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              {!isCollapsed && (
                <span className="text-lg font-bold text-secondary-900 dark:text-white">
                  EMS
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 lg:hidden"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                      : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800'
                  )
                }
              >
                {item.icon}
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            ))}

            <div className="pt-4 mt-4 border-t border-secondary-100 dark:border-secondary-700">
              <NavLink
                to="/settings"
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 font-medium'
                      : 'text-secondary-600 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-800'
                  )
                }
              >
                <Settings className="w-5 h-5" />
                {!isCollapsed && <span>Settings</span>}
              </NavLink>
            </div>
          </nav>

          <div className="p-4 border-t border-secondary-100 dark:border-secondary-700">
            <div className={cn('flex items-center gap-3', isCollapsed && 'justify-center')}>
              <Avatar
                firstName={employee?.first_name || 'U'}
                lastName={employee?.last_name || ''}
                size="sm"
              />
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900 dark:text-white truncate">
                    {employee?.first_name} {employee?.last_name}
                  </p>
                  <p className="text-xs text-secondary-500 dark:text-secondary-400">
                    {isAdmin ? 'Admin' : 'Employee'}
                  </p>
                </div>
              )}
              {!isCollapsed && (
                <button
                  onClick={signOut}
                  className="p-2 rounded-lg text-secondary-400 hover:text-error-500 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex items-center justify-center w-8 h-8 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-500 hover:bg-secondary-200 dark:hover:bg-secondary-600 absolute -right-4 top-20 transition-colors"
          >
            <ChevronLeft
              className={cn('w-4 h-4 transition-transform', isCollapsed && 'rotate-180')}
            />
          </button>
        </div>
      </aside>
    </>
  );
}
