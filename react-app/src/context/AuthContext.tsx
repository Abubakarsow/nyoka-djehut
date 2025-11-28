import React, { createContext, useState, useContext, ReactNode } from 'react';

interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: 'Farmer' | 'Trader' | 'Admin' | 'SuperAdmin';
    isPrimarySuperAdmin?: boolean; // true for the main super admin (001)
}

interface AuthContextType {
    user: User | null;
    login: (userData: User) => void;
    logout: () => void;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);

    const login = (userData: User) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    // Check local storage on load (simplified)
    React.useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// Helper functions for Super Admin checks
export const isSuperAdmin = (user: User | null): boolean => {
    return !!user && user.role === 'SuperAdmin';
};

export const isPrimarySuperAdmin = (user: User | null): boolean => {
    return isSuperAdmin(user) && !!user?.isPrimarySuperAdmin;
};
