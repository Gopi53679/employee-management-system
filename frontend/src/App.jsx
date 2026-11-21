import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Lazy-loaded routes for code splitting & optimal bundle performance
const HomePage = lazy(() => import('./pages/HomePage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Directory = lazy(() => import('./pages/Directory'));
const EmployeeForm = lazy(() => import('./pages/EmployeeForm'));
const Profile = lazy(() => import('./pages/Profile'));
const ComplianceHub = lazy(() => import('./pages/ComplianceHub'));
const PayrollOverview = lazy(() => import('./pages/PayrollOverview'));

const LoadingFallback = () => (
    <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '350px',
        color: 'var(--text-secondary)',
        gap: '1rem'
    }}>
        <div style={{
            width: '38px',
            height: '38px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--primary-color)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
        }} />
        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Loading view...</span>
        <style>{`
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `}</style>
    </div>
);

const AppLayout = () => {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="app-layout">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
            <div className="main-content">
                <Navbar onToggleSidebar={() => setCollapsed(!collapsed)} />
                <main className="page-container">
                    <Suspense fallback={<LoadingFallback />}>
                        <Routes>
                            <Route path="dashboard" element={<Analytics />} />
                            <Route path="directory" element={<Directory />} />
                            <Route path="create" element={<EmployeeForm />} />
                            <Route path="edit/:id" element={<EmployeeForm />} />
                            <Route path="employee/:id" element={<Profile />} />
                            <Route path="compliance" element={<ComplianceHub />} />
                            <Route path="payroll" element={<PayrollOverview />} />
                            <Route path="*" element={<Navigate to="/dashboard" replace />} />
                        </Routes>
                    </Suspense>
                </main>
            </div>
        </div>
    );
};

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <ToastProvider>
                    <Router>
                        <Suspense fallback={<LoadingFallback />}>
                            <Routes>
                                {/* 1. Public Home Page before Login */}
                                <Route path="/" element={<HomePage />} />

                                {/* 2. Public Login and Register Pages */}
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />

                                {/* 3. Protected Dashboard & Application Routes */}
                                <Route
                                    path="/*"
                                    element={
                                        <ProtectedRoute>
                                            <AppLayout />
                                        </ProtectedRoute>
                                    }
                                />
                            </Routes>
                        </Suspense>
                    </Router>
                </ToastProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
