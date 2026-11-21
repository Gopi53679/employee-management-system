import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    FaBuilding, 
    FaUsers, 
    FaChartPie, 
    FaMoneyBillWave, 
    FaFileContract, 
    FaShieldAlt, 
    FaArrowRight, 
    FaCheckCircle, 
    FaMoon, 
    FaSun, 
    FaSignInAlt,
    FaSignOutAlt,
    FaIdCard,
    FaUniversity,
    FaTimes
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const HomePage = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const [signedOutNotice, setSignedOutNotice] = useState(() => {
        return Boolean(location.state?.signedOut || sessionStorage.getItem('ems_just_signed_out'));
    });

    useEffect(() => {
        if (signedOutNotice) {
            sessionStorage.removeItem('ems_just_signed_out');
            const timer = setTimeout(() => {
                setSignedOutNotice(false);
            }, 6000);
            return () => clearTimeout(timer);
        }
    }, [signedOutNotice]);

    const handleSignOut = () => {
        logout();
        setSignedOutNotice(true);
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: 'var(--background-color)', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column' }}>
            {/* Navigation Header */}
            <header style={{
                height: '70px',
                borderBottom: '1px solid var(--border-color)',
                backgroundColor: 'var(--surface-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 2.5rem',
                position: 'sticky',
                top: 0,
                zIndex: 50,
                boxShadow: 'var(--shadow-sm)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 800, fontSize: '1.35rem', color: 'var(--primary-color)' }}>
                    <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.1rem'
                    }}>
                        <FaBuilding />
                    </div>
                    <span>EMS Pro</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {/* Theme Toggle Button */}
                    <button
                        onClick={toggleTheme}
                        className="theme-toggle"
                        title={theme === 'light' ? "Switch to Dark Mode" : "Switch to Light Mode"}
                    >
                        {theme === 'light' ? <FaMoon size={15} style={{ color: '#6366f1' }} /> : <FaSun size={15} style={{ color: '#f59e0b' }} />}
                    </button>

                    {isAuthenticated ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.55rem 1.25rem', fontWeight: 600 }}>
                                <FaChartPie size={13} /> <span>Dashboard ({user?.username})</span> <FaArrowRight size={11} />
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="btn btn-secondary"
                                style={{ padding: '0.55rem 1rem', fontWeight: 600, color: 'var(--danger-color)', cursor: 'pointer' }}
                                title="Sign Out"
                            >
                                <FaSignOutAlt size={13} /> <span>Sign Out</span>
                            </button>
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.55rem 1rem', fontWeight: 600 }}>
                                <FaSignInAlt /> <span>Sign In</span>
                            </Link>
                            <Link to="/register" className="btn btn-primary" style={{ padding: '0.55rem 1.15rem', fontWeight: 600 }}>
                                <span>Register</span>
                            </Link>
                        </>
                    )}
                </div>
            </header>

            {/* Signed Out Notification Banner */}
            {signedOutNotice && (
                <div style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.12)',
                    borderBottom: '1px solid rgba(16, 185, 129, 0.3)',
                    color: '#059669',
                    padding: '0.85rem 2.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontWeight: 600,
                    fontSize: '0.925rem'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <FaCheckCircle size={16} />
                        <span>You have been signed out successfully. Log in anytime to access the Dashboard.</span>
                    </div>
                    <button
                        onClick={() => setSignedOutNotice(false)}
                        style={{ background: 'transparent', border: 'none', color: '#059669', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        title="Dismiss"
                    >
                        <FaTimes size={14} />
                    </button>
                </div>
            )}

            {/* Hero Section */}
            <section style={{
                padding: '5rem 2rem 4rem 2rem',
                textAlign: 'center',
                maxWidth: '960px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
            }}>
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '9999px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary-color)',
                    fontSize: '0.825rem',
                    fontWeight: 600,
                    marginBottom: '1.5rem',
                    border: '1px solid rgba(37, 99, 235, 0.2)'
                }}>
                    ✨ Enterprise Personnel & Payroll Intelligence
                </div>

                <h1 style={{
                    fontSize: '3.2rem',
                    fontWeight: 800,
                    lineHeight: 1.15,
                    marginBottom: '1.25rem',
                    letterSpacing: '-0.02em',
                    color: 'var(--text-primary)'
                }}>
                    The Modern Engine for <br />
                    <span style={{
                        background: 'linear-gradient(135deg, #2563eb, #9333ea)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}>
                        Employee Lifecycle Management
                    </span>
                </h1>

                <p style={{
                    fontSize: '1.15rem',
                    color: 'var(--text-secondary)',
                    maxWidth: '720px',
                    lineHeight: 1.6,
                    marginBottom: '2.5rem'
                }}>
                    Complete full-stack platform managing employee directories, regulatory registrations (PAN, Aadhaar, EPF), compensation progression, and document compliance workflows.
                </p>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', fontWeight: 600, borderRadius: 'var(--radius)' }}>
                                <FaChartPie /> <span>Go to Admin Dashboard</span> <FaArrowRight />
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="btn btn-secondary"
                                style={{ padding: '0.8rem 1.75rem', fontSize: '1.05rem', fontWeight: 600, borderRadius: 'var(--radius)', color: 'var(--danger-color)', cursor: 'pointer' }}
                            >
                                <FaSignOutAlt /> <span>Sign Out</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1.05rem', fontWeight: 600, borderRadius: 'var(--radius)' }}>
                                <FaSignInAlt /> <span>Sign In to Portal</span>
                            </Link>
                            <Link to="/register" className="btn btn-secondary" style={{ padding: '0.8rem 1.75rem', fontSize: '1.05rem', fontWeight: 600, borderRadius: 'var(--radius)' }}>
                                <span>Register New Account</span>
                            </Link>
                        </>
                    )}
                    <Link to="/directory" className="btn btn-secondary" style={{ padding: '0.8rem 1.75rem', fontSize: '1.05rem', fontWeight: 500, borderRadius: 'var(--radius)' }}>
                        <FaUsers /> <span>View Directory (100+ Staff)</span>
                    </Link>
                </div>
            </section>

            {/* Quick Metrics Bar */}
            <section style={{
                maxWidth: '1100px',
                width: '100%',
                margin: '0 auto 4rem auto',
                padding: '0 2rem'
            }}>
                <div style={{
                    background: 'var(--surface-color)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '1rem',
                    padding: '2rem',
                    boxShadow: 'var(--shadow)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '2rem',
                    textAlign: 'center'
                }}>
                    <div>
                        <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary-color)' }}>105+</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Active & Exited Employees</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--success-color)' }}>₹ 14.4 Cr</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Annual Payroll Managed</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f59e0b' }}>280+</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Compliance Records Tracked</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#8b5cf6' }}>100%</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>Data Integrity & Audit Ready</div>
                    </div>
                </div>
            </section>

            {/* Feature Modules Grid */}
            <section style={{
                maxWidth: '1200px',
                width: '100%',
                margin: '0 auto 5rem auto',
                padding: '0 2rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                        Everything Needed to Run People Operations
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                        Built with enterprise standards, relational integrity, and rapid search.
                    </p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '1.75rem'
                }}>
                    {/* Card 1 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaUsers />
                        </div>
                        <h3 style={{ margin: 0 }}>Staff Directory & Profiles</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Search across 100+ employee records in milliseconds. Filter by Active or Inactive status with complete pagination controls.
                        </p>
                    </div>

                    {/* Card 2 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--info-light)', color: 'var(--info-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaChartPie />
                        </div>
                        <h3 style={{ margin: 0 }}>Executive Analytics</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Real-time headcount ratios, compensation expenditure breakdowns by tier (L1 to L5), and compliance verification funnels.
                        </p>
                    </div>

                    {/* Card 3 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--success-light)', color: 'var(--success-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaMoneyBillWave />
                        </div>
                        <h3 style={{ margin: 0 }}>Compensation & CTC History</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Track salary revisions and level transitions over time with full historical auditing of every employee's compensation history.
                        </p>
                    </div>

                    {/* Card 4 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--warning-light)', color: 'var(--warning-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaFileContract />
                        </div>
                        <h3 style={{ margin: 0 }}>Regulatory Compliance Hub</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Verify statutory documents, address proofs, and educational credentials. Track pending versus verified records organization-wide.
                        </p>
                    </div>

                    {/* Card 5 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#fdf2f8', color: '#db2777', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaIdCard />
                        </div>
                        <h3 style={{ margin: 0 }}>Statutory Registrations</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Built-in validation for 10-digit PAN, 12-digit Aadhaar, UAN/EPF numbers, and ESI registrations with duplicate-checking.
                        </p>
                    </div>

                    {/* Card 6 */}
                    <div className="card" style={{ margin: 0, padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: '#f5f3ff', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.35rem' }}>
                            <FaUniversity />
                        </div>
                        <h3 style={{ margin: 0 }}>Disbursement Banking</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                            Store employee bank accounts with validated IFSC codes and branch records for automated payroll disbursements.
                        </p>
                    </div>
                </div>
            </section>

            {/* Simple Clean Footer (No bottom Sign In) */}
            <footer style={{
                borderTop: '1px solid var(--border-color)',
                padding: '1.75rem 2rem',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                fontSize: '0.875rem',
                backgroundColor: 'var(--surface-color)',
                marginTop: 'auto'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1200px', margin: '0 auto', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                        <FaBuilding /> <span>EMS Pro</span>
                    </div>
                    <span>Employee Management System · Django & React</span>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;
