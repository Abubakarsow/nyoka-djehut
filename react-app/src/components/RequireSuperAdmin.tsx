import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, isSuperAdmin } from '../context/AuthContext';

interface Props {
    children: React.ReactNode;
}

const RequireSuperAdmin: React.FC<Props> = ({ children }) => {
    const { user } = useAuth();
    if (!user || !isSuperAdmin(user)) {
        // Redirect non-superadmin users to dashboard or home
        return <Navigate to="/dashboard" replace />;
    }
    return <>{children}</>;
};

export default RequireSuperAdmin;
