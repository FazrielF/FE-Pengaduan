import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import UserLayout from '../layouts/UserLayout';
import AdminLayout from '../layouts/AdminLayout';

// Auth Pages
import Login from '../pages/Login';
import Register from '../pages/Register';

// User Pages
import UserDashboard from '../pages/user/Dashboard';
import UserCreateComplaint from '../pages/user/CreateComplaint';
import UserComplaints from '../pages/user/Complaints';
import UserComplaintDetail from '../pages/user/ComplaintDetail';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminComplaints from '../pages/admin/Complaint';
import AdminComplaintDetail from '../pages/admin/ComplaintDetail';
import AdminComplaintResponses from '../pages/admin/ComplaintResponses';
import AdminCategories from '../pages/admin/Categories';
import AdminUsers from '../pages/admin/Users';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* User Routes */}
      <Route
        path="/user/*"
        element={
          <ProtectedRoute requiredRole="user">
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="create-complaint" element={<UserCreateComplaint />} />
        <Route path="complaints" element={<UserComplaints />} />
        <Route path="complaints/:id" element={<UserComplaintDetail />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="complaints/:id" element={<AdminComplaintDetail />} />
        <Route path="complaint-responses" element={<AdminComplaintResponses />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
