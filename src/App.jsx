import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './Store/AuthStore.js'; // <-- FIX: Explicit relative path

// Import all your page components
import Home from './Pages/Home.jsx'; // <-- FIX: Explicit relative path
import Login from './Pages/Login.jsx'; // <-- FIX: Explicit relative path
import RegisterNursery from './Pages/RegisterNursery.jsx'; // <-- FIX: Explicit relative path
import ManagerDashboard from './Pages/ManagerDashboard.jsx'; // <-- FIX: Explicit relative path
import CashierDashboard from './Pages/CashierDashboard.jsx'; // <-- FIX: Explicit relative path
import ActivateCashier from './Pages/ActivateCashier.jsx'; // <-- FIX: Explicit relative path
import InventoryPage from './Pages/InventoryPage.jsx'; // <-- FIX: Explicit relative path

// ... (ProtectedRoute and PublicRoute components remain the same) ...
const ProtectedRoute = ({ children, allowedRoles }) => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    // Not logged in, redirect to login
    return <Navigate to="/login" replace />;
  }

  // Ensure user object exists before accessing role
  if (!user || !user.role) {
     // Handle case where user data might be loading or incomplete
     console.error("ProtectedRoute: User or user role is undefined", user);
     // Redirect to login or show loading state? For now, redirect to login.
     return <Navigate to="/login" replace />;
  }


  if (!allowedRoles.includes(user.role)) {
    // Logged in, but wrong role
    // Redirect them to their *own* dashboard
    const dashboardPath = user.role === 'manager' ? '/manager' : '/cashier';
    return <Navigate to={dashboardPath} replace />;
  }

  // Logged in AND has the correct role
  return children;
};

const PublicRoute = ({ children }) => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isAuthenticated && user && user.role) { // Check user and role exist
    // If they are logged in, send them to their dashboard
    const dashboardPath = user.role === 'manager' ? '/manager' : '/cashier';
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
};


function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Home />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register-nursery"
        element={
          <PublicRoute>
            <RegisterNursery />
          </PublicRoute>
        }
      />
      <Route
        path="/activate"
        element={
          <PublicRoute>
            <ActivateCashier />
          </PublicRoute>
        }
      />

      {/* Protected Manager Routes */}
      <Route
        path="/manager"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <ManagerDashboard />
          </ProtectedRoute>
        }
      />
       {/* --- NEW INVENTORY ROUTE --- */}
      <Route
        path="/manager/inventory"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <InventoryPage />
          </ProtectedRoute>
        }
      />
      {/* --- END NEW ROUTE --- */}


      {/* Protected Cashier Routes */}
      <Route
        path="/cashier"
        element={
          <ProtectedRoute allowedRoles={['cashier']}>
            <CashierDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch-all for unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

