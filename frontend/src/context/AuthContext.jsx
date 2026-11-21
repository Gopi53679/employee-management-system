import React, { createContext, useContext, useState } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('ems_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem('ems_token') || null;
    });

    const [loading, setLoading] = useState(false);

    const login = async (username, password) => {
        setLoading(true);
        try {
            const response = await api.post('auth/login/', { username, password });
            const data = response.data;
            const authToken = data.token;
            const userData = {
                username: data.username,
                email: data.email,
                is_staff: data.is_staff,
                role: data.role,
            };

            setUser(userData);
            setToken(authToken);

            if (authToken) {
                localStorage.setItem('ems_token', authToken);
            }
            localStorage.setItem('ems_user', JSON.stringify(userData));

            return { success: true, user: userData };
        } catch (error) {
            const message = error.response?.data?.detail || 'Invalid username or password';
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const register = async (username, email, password) => {
        setLoading(true);
        try {
            const response = await api.post('auth/register/', { username, email, password });
            const data = response.data;
            const authToken = data.token;
            const userData = {
                username: data.username,
                email: data.email,
                is_staff: data.is_staff,
                role: data.role,
            };

            setUser(userData);
            setToken(authToken);

            if (authToken) {
                localStorage.setItem('ems_token', authToken);
            }
            localStorage.setItem('ems_user', JSON.stringify(userData));

            return { success: true, user: userData };
        } catch (error) {
            const message = error.response?.data?.detail || 'Failed to register account.';
            return { success: false, error: message };
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        sessionStorage.setItem('ems_just_signed_out', 'true');
        setUser(null);
        setToken(null);
        localStorage.removeItem('ems_user');
        localStorage.removeItem('ems_token');
        try {
            api.post('auth/logout/', {}, { timeout: 2000 }).catch(() => {});
        } catch {
            // Ignore error on logout
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, isAuthenticated: Boolean(user && token), login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
