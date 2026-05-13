import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/types';

// Pages
import Login from '@/pages/auth/Login';
import Dashboard from '@/pages/owner/Dashboard';
import Employees from '@/pages/owner/Employees';
import Menu from '@/pages/owner/Menu';
import WaiterInterface from '@/pages/waiter/WaiterInterface';
import KitchenDisplay from '@/pages/kitchen/KitchenDisplay';
import BarDisplay from '@/pages/bar/BarDisplay';
import CashierPOS from '@/pages/cashier/CashierPOS';

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user?.role as UserRole)) {
    // Redirect to appropriate dashboard based on role
    if (user?.role === 'waiter') return <Navigate to="/waiter" replace />;
    if (user?.role === 'kitchen') return <Navigate to="/kitchen" replace />;
    if (user?.role === 'bar') return <Navigate to="/bar" replace />;
    if (user?.role === 'cashier') return <Navigate to="/cashier" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Role-based redirect component
const RoleBasedRedirect: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on role
  switch (user?.role) {
    case 'owner':
    case 'manager':
      return <Navigate to="/dashboard" replace />;
    case 'waiter':
      return <Navigate to="/waiter" replace />;
    case 'kitchen':
      return <Navigate to="/kitchen" replace />;
    case 'bar':
      return <Navigate to="/bar" replace />;
    case 'cashier':
      return <Navigate to="/cashier" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Root redirect */}
          <Route path="/" element={<RoleBasedRedirect />} />

          {/* Owner/Manager Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['owner', 'manager']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees"
            element={
              <ProtectedRoute allowedRoles={['owner', 'manager']}>
                <Employees />
              </ProtectedRoute>
            }
          />
          <Route
            path="/menu"
            element={
              <ProtectedRoute allowedRoles={['owner', 'manager']}>
                <Menu />
              </ProtectedRoute>
            }
          />

          {/* Waiter Routes */}
          <Route
            path="/waiter"
            element={
              <ProtectedRoute allowedRoles={['waiter', 'manager', 'owner']}>
                <WaiterInterface />
              </ProtectedRoute>
            }
          />

          {/* Kitchen Routes */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute allowedRoles={['kitchen', 'manager', 'owner']}>
                <KitchenDisplay />
              </ProtectedRoute>
            }
          />

          {/* Bar Routes */}
          <Route
            path="/bar"
            element={
              <ProtectedRoute allowedRoles={['bar', 'manager', 'owner']}>
                <BarDisplay />
              </ProtectedRoute>
            }
          />

          {/* Cashier Routes */}
          <Route
            path="/cashier"
            element={
              <ProtectedRoute allowedRoles={['cashier', 'manager', 'owner']}>
                <CashierPOS />
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
