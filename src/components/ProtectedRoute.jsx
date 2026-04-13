import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, role, allowedRoles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        // You might want a spinner here
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!user) {
        // Redirect to appropriate login page based on the requested role, or generic login
        let redirectPath = '/login';
        if (role === 'SUPER_ADMIN') redirectPath = '/super-admin/login';
        if (role === 'ADMIN') redirectPath = '/admin/login';
        if (role === 'THEATRE_OWNER') redirectPath = '/theatre-owner/login';

        return <Navigate to={redirectPath} state={{ from: location }} replace />;
    }

    // Role Check
    // Support both single 'role' prop and array 'allowedRoles'
    const roles = allowedRoles || (role ? [role] : []);

    if (roles.length > 0 && !roles.includes(user.role)) {
        // Unauthorized
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
