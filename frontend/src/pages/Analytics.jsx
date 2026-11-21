import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
    FaUsers, 
    FaUserCheck, 
    FaMoneyBillWave, 
    FaFileContract, 
    FaArrowRight, 
    FaUserPlus, 
    FaCheckCircle, 
    FaClock, 
    FaHourglassHalf,
    FaExclamationTriangle,
    FaChartPie
} from 'react-icons/fa';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import PieChart from '../components/PieChart';

const Analytics = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await api.get('analytics/');
            setData(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load analytics data.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                Loading analytics & charts...
            </div>
        );
    }

    if (error || !data) {
        return (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--danger-color)' }}>
                {error || 'No analytics data available.'}
            </div>
        );
    }

    const { summary, level_distribution, recent_employees } = data;
    const userTitle = typeof user === 'string'
        ? user.charAt(0).toUpperCase() + user.slice(1).toLowerCase()
        : (user?.username ? user.username.charAt(0).toUpperCase() + user.username.slice(1).toLowerCase() : 'Admin');

    const activeRate = summary.total_employees > 0
        ? Math.round((summary.active_employees / summary.total_employees) * 100)
        : 0;

    const complianceRate = summary.total_compliance_docs > 0
        ? Math.round((summary.verified_compliance_docs / summary.total_compliance_docs) * 100)
        : 0;

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val || 0);
    };

    // Data for Pie Charts
    const complianceChartData = [
        { label: 'Verified & Approved', value: summary.verified_compliance_docs, color: '#10b981' },
        { label: 'Submitted (In Review)', value: summary.submitted_compliance_docs, color: '#3b82f6' },
        { label: 'Pending Submission', value: summary.pending_compliance_docs, color: '#f59e0b' },
    ];

    const workforceChartData = [
        { label: 'Active Personnel', value: summary.active_employees, color: '#10b981' },
        { label: 'Inactive / Exited', value: summary.inactive_employees, color: '#94a3b8' },
    ];

    const levelColors = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f97316'];
    const levelChartData = level_distribution.map((item, idx) => ({
        label: `Level ${item.main_level}`,
        value: item.count,
        color: levelColors[idx % levelColors.length]
    }));

    return (
        <div>
            {/* Page Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Executive Analytics</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                        Welcome back, <strong>{userTitle}</strong>. Visual metrics and workforce distribution.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link to="/directory" className="btn btn-secondary">
                        <FaUsers /> View Directory
                    </Link>
                    <Link to="/compliance" className="btn btn-secondary">
                        <FaFileContract /> Compliance Hub
                    </Link>
                    <Link to="/create" className="btn btn-primary">
                        <FaUserPlus /> Add Employee
                    </Link>
                </div>
            </div>

            {/* 4 Primary KPI Stat Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '1.25rem',
                marginBottom: '1.75rem'
            }}>
                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            TOTAL HEADCOUNT
                        </span>
                        <div style={{ fontSize: '1.85rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {summary.total_employees}
                        </div>
                        <span className="badge badge-info">
                            {summary.active_employees} Active · {summary.inactive_employees} Exited
                            {summary.deleted_employees > 0 ? ` · ${summary.deleted_employees} Archived` : ''}
                        </span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                        <FaUsers />
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            ACTIVE RETENTION
                        </span>
                        <div style={{ fontSize: '1.85rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {activeRate}%
                        </div>
                        <span className="badge badge-active">
                            <FaUserCheck style={{ marginRight: '4px' }} /> {summary.active_employees} Working
                        </span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success-color)' }}>
                        <FaUserCheck />
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            ANNUAL PAYROLL (CTC)
                        </span>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {formatCurrency(summary.total_annual_ctc)}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            Active compensation pool
                        </span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--info-light)', color: 'var(--info-color)' }}>
                        <FaMoneyBillWave />
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            COMPLIANCE RATE
                        </span>
                        <div style={{ fontSize: '1.85rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {complianceRate}%
                        </div>
                        <span className="badge badge-warning">
                            {summary.pending_compliance_docs} Pending to Submit
                        </span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning-color)' }}>
                        <FaFileContract />
                    </div>
                </div>
            </div>

            {/* Document Submission Insights Banner */}
            <div className="card" style={{
                background: 'var(--surface-color)',
                border: '1px solid var(--border-color)',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.75rem',
                borderLeft: '4px solid #f59e0b'
            }}>
                <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                    <div className="flex items-center gap-3">
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            backgroundColor: 'var(--warning-light)',
                            color: 'var(--warning-color)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.1rem'
                        }}>
                            <FaExclamationTriangle />
                        </div>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                                Active Compliance: {summary.active_employees_pending_docs || summary.pending_compliance_docs} active personnel have {summary.pending_compliance_docs} documents pending submission
                            </div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', marginTop: '2px' }}>
                                Total {summary.total_compliance_docs} required documents across {summary.active_employees} active personnel · {summary.submitted_compliance_docs} in review · {summary.verified_compliance_docs} verified
                                {summary.inactive_pending_compliance_docs > 0 && ` (${summary.inactive_pending_compliance_docs} archived pending from exited personnel)`}
                            </div>
                        </div>
                    </div>
                    <Link to="/compliance" className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                        View Pending Documents <FaArrowRight size={11} />
                    </Link>
                </div>
            </div>

            {/* 3 Interactive Pie & Donut Charts Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
                gap: '1.5rem',
                marginBottom: '1.75rem'
            }}>
                {/* Pie Chart 1: Compliance Funnel */}
                <div className="card" style={{ margin: 0, padding: '1.5rem' }}>
                    <PieChart
                        title="Compliance Document Status"
                        subtitle={`${summary.total_compliance_docs} Documents Tracked`}
                        data={complianceChartData}
                        size={210}
                        donut={true}
                    />
                </div>

                {/* Pie Chart 2: Workforce Status */}
                <div className="card" style={{ margin: 0, padding: '1.5rem' }}>
                    <PieChart
                        title="Workforce Status Distribution"
                        subtitle={`${summary.total_employees} Total Headcount`}
                        data={workforceChartData}
                        size={210}
                        donut={true}
                    />
                </div>

                {/* Pie Chart 3: Grade / Level Distribution */}
                <div className="card" style={{ margin: 0, padding: '1.5rem' }}>
                    <PieChart
                        title="Grade & Level Breakdown"
                        subtitle="Active Roles by Seniority Band"
                        data={levelChartData}
                        size={210}
                        donut={true}
                    />
                </div>
            </div>

            {/* Recent Hires Table (Continuous IDs) */}
            <div className="card" style={{ margin: 0 }}>
                <div className="card-header">
                    <h2>Recently Added Employees (Continuous IDs)</h2>
                    <Link to="/directory" style={{ fontSize: '0.85rem', color: 'var(--primary-color)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        Open Full Directory ({summary.total_employees} Staff) <FaArrowRight size={11} />
                    </Link>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Emp ID</th>
                                <th>Full Name</th>
                                <th>Joining Date</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent_employees.map(emp => (
                                <tr key={emp.emp_id}>
                                    <td>
                                        <Link to={`/employee/${emp.emp_id}`} style={{ fontWeight: 600, color: 'var(--primary-color)' }}>
                                            {emp.emp_id}
                                        </Link>
                                    </td>
                                    <td>{emp.fname} {emp.lname}</td>
                                    <td>{emp.start_date}</td>
                                    <td>
                                        <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>
                                            {emp.status}
                                        </span>
                                    </td>
                                    <td>
                                        <Link to={`/employee/${emp.emp_id}`} className="btn btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}>
                                            View Profile
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {recent_employees.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)' }}>
                                        No recent employees found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
