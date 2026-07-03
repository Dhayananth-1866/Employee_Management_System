import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ThemeProvider, ToastProvider, useAuth } from './contexts';
import ToastContainer from './components/ui/Toast';
import {
  LoginPage,
  RegisterPage,
  AdminDashboardPage,
  EmployeeDashboardPage,
  EmployeeListPage,
  EmployeeDetailPage,
  AddEmployeePage,
  EditEmployeePage,
  ProfilePage,
  SettingsPage,
  DepartmentsPage,
  NotFoundPage,
} from './pages';
import { PageLoader } from './components/ui/Spinner';

function DashboardRouter() {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return isAdmin ? <AdminDashboardPage /> : <EmployeeDashboardPage />;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />

      <Route path="/dashboard" element={<DashboardRouter />} />

      <Route path="/employees" element={<EmployeeListPage />} />
      <Route path="/employees/add" element={<AddEmployeePage />} />
      <Route path="/employees/:id" element={<EmployeeDetailPage />} />
      <Route path="/employees/:id/edit" element={<EditEmployeePage />} />

      <Route path="/departments" element={<DepartmentsPage />} />

      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/settings" element={<SettingsPage />} />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppRoutes />
            <ToastContainer />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
