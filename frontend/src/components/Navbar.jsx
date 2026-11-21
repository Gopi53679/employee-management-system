import React, { useEffect } from 'react';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const toTitleCase = (str) => {
    if (!str) return 'User';
    return String(str)
        .replace(/[_-]/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

const Navbar = ({ onToggleSidebar }) => {
    const { user } = useAuth();

    // Format user safely as a Title String (Title Case)
    const userTitleString = typeof user === 'string'
        ? toTitleCase(user)
        : toTitleCase(user?.username || user?.email?.split('@')[0] || 'Admin');

    useEffect(() => {
        if (userTitleString) {
            document.title = `EMS Pro | ${userTitleString}`;
        }
    }, [userTitleString]);

    return (
        <header className="topbar">
            <div className="topbar-left">
                {onToggleSidebar && (
                    <button className="sidebar-toggle-btn" onClick={onToggleSidebar} title="Toggle Sidebar">
                        <FaBars size={16} />
                    </button>
                )}
                <span className="topbar-title" title={`Employee Management System · Active User: ${userTitleString}`}>
                    Employee Management System
                </span>
            </div>

            <div className="topbar-actions">
                {user && (
                    <div
                        className="user-badge"
                        title={`User: ${userTitleString} (${user?.role || 'Administrator'})`}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.65rem',
                            padding: '0.35rem 0.85rem 0.35rem 0.45rem',
                            backgroundColor: 'var(--surface-hover)',
                            borderRadius: '9999px',
                            border: '1px solid var(--border-color)',
                            boxShadow: 'var(--shadow-sm)'
                        }}
                    >
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, var(--primary-color), #7c3aed)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            flexShrink: 0
                        }}>
                            {userTitleString.charAt(0)}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
                            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                                {userTitleString}
                            </span>
                            <span style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>
                                {user?.role || 'Administrator'}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Navbar;
