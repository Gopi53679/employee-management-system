import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
    FaHome,
    FaChartPie, 
    FaUsers, 
    FaUserPlus, 
    FaMoneyBillWave, 
    FaFileContract, 
    FaSignOutAlt, 
    FaMoon, 
    FaSun, 
    FaChevronLeft, 
    FaChevronRight,
    FaBuilding
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Sidebar = ({ collapsed, setCollapsed }) => {
    const { logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true, state: { signedOut: true } });
    };

    // Systematically sorted navigation options
    const navItems = [
        { path: '/', label: 'Home Page', icon: <FaHome className="nav-icon" /> },
        { path: '/dashboard', label: 'Analytics Dashboard', icon: <FaChartPie className="nav-icon" /> },
        { path: '/directory', label: 'Employee Directory', icon: <FaUsers className="nav-icon" /> },
        { path: '/create', label: 'Add Employee', icon: <FaUserPlus className="nav-icon" /> },
        { path: '/payroll', label: 'Compensation & CTC', icon: <FaMoneyBillWave className="nav-icon" /> },
        { path: '/compliance', label: 'Compliance Hub', icon: <FaFileContract className="nav-icon" /> },
    ];

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            {/* Header */}
            <div className="sidebar-header">
                {!collapsed && (
                    <NavLink to="/dashboard" className="sidebar-logo">
                        <FaBuilding style={{ color: 'var(--primary-color)' }} />
                        <span>EMS Pro</span>
                    </NavLink>
                )}
                <button 
                    className="sidebar-toggle-btn"
                    onClick={() => setCollapsed(!collapsed)}
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? <FaChevronRight size={14} /> : <FaChevronLeft size={14} />}
                </button>
            </div>

            {/* Navigation links in systematic order */}
            <nav className="sidebar-nav">
                {navItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/'}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                        title={collapsed ? item.label : undefined}
                    >
                        {item.icon}
                        {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* Footer with Unified Theme Toggle and Logout */}
            <div className="sidebar-footer">
                {/* Unified Theme Toggle */}
                <button 
                    onClick={toggleTheme}
                    className="nav-item"
                    style={{ background: 'var(--surface-hover)', border: '1px solid var(--border-color)', width: '100%', cursor: 'pointer', textAlign: 'left' }}
                    title={collapsed ? (theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode') : undefined}
                >
                    {theme === 'light' ? <FaMoon className="nav-icon" style={{ color: '#6366f1' }} /> : <FaSun className="nav-icon" style={{ color: '#f59e0b' }} />}
                    {!collapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
                </button>

                {/* Unified Logout option */}
                <button 
                    onClick={handleLogout}
                    className="nav-item"
                    style={{ background: 'transparent', border: '1px solid transparent', width: '100%', color: 'var(--danger-color)', cursor: 'pointer' }}
                    title={collapsed ? 'Sign Out' : undefined}
                >
                    <FaSignOutAlt className="nav-icon" />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
