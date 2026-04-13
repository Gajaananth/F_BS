import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used within an AuthProvider");
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();

    // Helper to get role from path (simplistic detection)
    const getRoleFromPath = (pathname) => {
        if (pathname.includes('/super-admin')) return 'SUPER_ADMIN';
        if (pathname.includes('/admin')) return 'ADMIN';
        if (pathname.includes('/theatre-owner')) return 'THEATRE_OWNER';
        if (pathname.includes('/staff')) return 'SUB_MEMBER';
        return 'AUDIENCE'; // Default or 'USER'
    };

    const loadUserForPath = () => {
        // Priority 1: Check specifically based on current URL path
        const pathRole = getRoleFromPath(location.pathname);
        if (pathRole !== 'AUDIENCE') {
            const stored = sessionStorage.getItem(`session_${pathRole}`);
            if (stored) return JSON.parse(stored).user;
        }

        // Priority 2: Check for ANY established active session if on a generic/audience page
        const lastActiveRole = sessionStorage.getItem('activeRole');
        if (lastActiveRole) {
            const stored = sessionStorage.getItem(`session_${lastActiveRole}`);
            if (stored) return JSON.parse(stored).user;
        }

        // Priority 3: Fallback search if on audience page
        const roles = ['SUPER_ADMIN', 'ADMIN', 'THEATRE_OWNER', 'SUB_MEMBER', 'AUDIENCE'];
        for (const role of roles) {
            const stored = sessionStorage.getItem(`session_${role}`);
            if (stored) return JSON.parse(stored).user;
        }

        return null;
    };

    useEffect(() => {
        // Cleanup legacy localStorage session data once to ensure a clean transition
        const roles = ['SUPER_ADMIN', 'ADMIN', 'THEATRE_OWNER', 'SUB_MEMBER', 'AUDIENCE'];
        roles.forEach(role => localStorage.removeItem(`session_${role}`));
        localStorage.removeItem('activeRole');

        // Initial load
        const currentUser = loadUserForPath();
        setUser(currentUser);
        setLoading(false);
    }, []);

    useEffect(() => {
        const currentUser = loadUserForPath();
        setUser(currentUser);
    }, [location.pathname]);

    const login = async (email, password, expectedRole) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { token, user } = response.data;

            // Validate Role if expected
            // (Backend should return role)

            // Save to Role-Specific Key
            const sessionData = { token, user };
            const sessionKey = `session_${user.role}`;

            sessionStorage.setItem(sessionKey, JSON.stringify(sessionData));
            sessionStorage.setItem('activeRole', user.role);

            // If the role matches what we expect or where we are going, set it
            setUser(user);
            return { success: true, user };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            return { success: true, message: response.data.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    };

    const logout = (role) => {
        // Logout *specific* role or current
        const targetRole = role || user?.role;
        if (targetRole) {
            sessionStorage.removeItem(`session_${targetRole}`);
            if (sessionStorage.getItem('activeRole') === targetRole) {
                sessionStorage.removeItem('activeRole');
            }
        }
        setUser(null);

        // Reset global UI state (e.g. scroll locks from modals)
        document.body.style = '';
        document.body.classList.remove('overflow-hidden'); // Just in case class-based locking is used

        // Force navigation to home
        navigate('/', { replace: true });
    };

    // API Interceptor Helper
    // We need to tell the API service WHICH token to use.
    // This usually means `api.js` needs to act dynamically or we explicitly set headers.
    // A common pattern: api.defaults.headers.common['Authorization'] = ...
    // BUT with concurrent roles, the interceptor inside `services/api.js` needs to be smart.
    // We'll update `api.js` to read from the *Window Location* to pick the token!

    // For now, exposure
    const value = {
        user,
        loading,
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
