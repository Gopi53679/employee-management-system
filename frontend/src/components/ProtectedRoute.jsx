import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        const justSignedOut = sessionStorage.getItem('ems_just_signed_out');
        if (justSignedOut || location.state?.signedOut) {
            return <Navigate to="/" replace state={{ signedOut: true }} />;
        }
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;
