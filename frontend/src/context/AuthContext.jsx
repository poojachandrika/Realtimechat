/**
 * Authentication Context
 * Manages user authentication state and provides login/logout/register functions.
 */
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../api/client';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Check if user is already logged in on mount
    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            loadUser();
        } else {
            setLoading(false);
        }
    }, []);

    const loadUser = async () => {
        try {
            const userData = await authAPI.getCurrentUser();
            setUser(userData);
        } catch (err) {
            console.error('Failed to load user:', err);
            localStorage.removeItem('access_token');
        } finally {
            setLoading(false);
        }
    };

    const register = async (userData) => {
        try {
            setError(null);
            await authAPI.register(userData);
            // After successful registration, we show a success message in UI 
            // instead of auto-logging in to allow user to see "Registered successfully!"
            return true;
        } catch (err) {
            const errorMsg = err.response?.data?.detail || 'Registration failed';
            setError(errorMsg);
            throw new Error(errorMsg);
        }
    };

    const login = async (email, password) => {
        try {
            setError(null);
            const data = await authAPI.login(email, password);
            localStorage.setItem('access_token', data.access_token);
            await loadUser();
        } catch (err) {
            const errorMsg = err.response?.data?.detail || 'Login failed';
            setError(errorMsg);
            throw new Error(errorMsg);
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        setUser(null);
    };

    const value = {
        user,
        loading,
        error,
        register,
        login,
        logout,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
