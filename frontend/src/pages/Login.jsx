import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FaBuilding, FaLock, FaUser, FaEye, FaEyeSlash, FaSun, FaMoon, FaArrowRight, FaHome } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { isAuthenticated, login } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const targetPath = location.state?.from?.pathname;
    const from = (targetPath && targetPath !== '/') ? targetPath : '/dashboard';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await login(username, password);
        setLoading(false);

        if (result.success) {
            showToast(`Welcome back, ${username}!`, 'success');
            navigate(from, { replace: true });
        } else {
            setError(result.error);
        }
    };

    const handleFillDemo = () => {
        setUsername('admin');
        setPassword('admin123');
        setError('');
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--background-color)',
            padding: '1.5rem',
            position: 'relative'
        }}>
            {/* Top-Left Back to Home */}
            <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500 }}>
                    <FaHome /> <span>Back to Home</span>
                </Link>
            </div>

            {/* Top-Right Theme Toggle */}
            <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                <button
                    onClick={toggleTheme}
                    className="theme-toggle"
                    title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
                >
                    {theme === 'light' ? <FaMoon size={15} style={{ color: '#6366f1' }} /> : <FaSun size={15} style={{ color: '#f59e0b' }} />}
                </button>
            </div>

            <div style={{
                width: '100%',
                maxWidth: '440px',
                background: 'var(--surface-color)',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-lg)',
                padding: '2.5rem',
            }}>
                {/* Brand Header */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '0.75rem',
                        background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        margin: '0 auto 1rem auto',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)'
                    }}>
                        <FaBuilding />
                    </div>
                    <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>
                        Welcome to EMS Pro
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Sign in to manage company personnel & payroll
                    </p>
                </div>

                {/* Error Banner */}
                {error && (
                    <div style={{
                        backgroundColor: 'var(--danger-light)',
                        color: 'var(--danger-color)',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        marginBottom: '1.25rem',
                        border: '1px solid var(--danger-color)'
                    }}>
                        {error}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <div style={{ position: 'relative' }}>
                            <FaUser style={{
                                position: 'absolute',
                                left: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--text-muted)'
                            }} />
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter username"
                                style={{ paddingLeft: '38px' }}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <div style={{ position: 'relative' }}>
                            <FaLock style={{
                                position: 'absolute',
                                left: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--text-muted)'
                            }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                style={{ paddingLeft: '38px', paddingRight: '40px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    cursor: 'pointer'
                                }}
                            >
                                {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                        style={{ width: '100%', padding: '0.75rem', marginTop: '0.75rem', fontSize: '0.95rem' }}
                    >
                        {loading ? 'Authenticating...' : <><span>Sign In</span> <FaArrowRight size={13} /></>}
                    </button>
                </form>

                {/* Demo Credentials Quick-Fill */}
                <div style={{
                    marginTop: '1.5rem',
                    paddingTop: '1.25rem',
                    borderTop: '1px solid var(--border-color)',
                    textAlign: 'center'
                }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
                        Quick demo access:
                    </p>
                    <button
                        type="button"
                        onClick={handleFillDemo}
                        className="btn btn-secondary"
                        style={{ width: '100%', fontSize: '0.825rem', padding: '0.5rem' }}
                    >
                        ⚡ Autofill Demo Admin (admin / admin123)
                    </button>

                    <div style={{ marginTop: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: 'var(--primary-color)', fontWeight: 600 }}>
                            Register here
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
