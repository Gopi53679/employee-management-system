import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaMoneyBillWave, FaCoins, FaAward, FaSearch, FaArrowRight } from 'react-icons/fa';
import api from '../api';

const PayrollOverview = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchPayroll();
    }, []);

    const fetchPayroll = async () => {
        setLoading(true);
        try {
            const res = await api.get('payroll/');
            setRecords(res.data);
        } catch (err) {
            console.error('Failed to fetch payroll:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(val || 0);
    };

    const filtered = records.filter(r => {
        const q = search.toLowerCase();
        return (
            r.emp_id.toLowerCase().includes(q) ||
            r.emp_name.toLowerCase().includes(q) ||
            r.int_title.toLowerCase().includes(q) ||
            r.ext_title.toLowerCase().includes(q)
        );
    });

    const totalExpenditure = records.reduce((acc, curr) => acc + (curr.ctc_amt || 0), 0);
    const avgSalary = records.length > 0 ? Math.round(totalExpenditure / records.length) : 0;
    const maxSalary = records.length > 0 ? Math.max(...records.map(r => r.ctc_amt || 0)) : 0;

    return (
        <div>
            {/* Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Compensation & CTC Overview</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                        Company-wide compensation structures, career bands, and active salary budgets.
                    </p>
                </div>
            </div>

            {/* Stat Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '1.25rem',
                marginBottom: '1.75rem'
            }}>
                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            TOTAL ANNUAL PAYROLL
                        </span>
                        <div style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {formatCurrency(totalExpenditure)}
                        </div>
                        <span className="badge badge-info">{records.length} Active Packages</span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                        <FaMoneyBillWave />
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            AVERAGE ANNUAL CTC
                        </span>
                        <div style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {formatCurrency(avgSalary)}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Per active employee</span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success-color)' }}>
                        <FaCoins />
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            TOP EXECUTIVE PACKAGE
                        </span>
                        <div style={{ fontSize: '1.65rem', fontWeight: 700, margin: '0.25rem 0', color: 'var(--text-primary)' }}>
                            {formatCurrency(maxSalary)}
                        </div>
                        <span className="badge badge-warning">Highest Band</span>
                    </div>
                    <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning-color)' }}>
                        <FaAward />
                    </div>
                </div>
            </div>

            {/* Search filter */}
            <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem' }}>
                <div style={{ position: 'relative', maxWidth: '400px' }}>
                    <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search by Employee, Role, or Designation..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ paddingLeft: '38px' }}
                    />
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    Loading payroll records...
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Designation (Internal / External)</th>
                                <th>Career Band</th>
                                <th>Effective Since</th>
                                <th>Annual CTC</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(item => (
                                <tr key={item.id}>
                                    <td>
                                        <Link to={`/employee/${item.emp_id}`} style={{ fontWeight: 600, color: 'var(--primary-color)' }}>
                                            {item.emp_name}
                                        </Link>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {item.emp_id}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {item.ext_title || item.int_title}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            Internal: {item.int_title}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge" style={{ backgroundColor: 'var(--surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                                            {item.main_level} - {item.sub_level}
                                        </span>
                                    </td>
                                    <td>
                                        {item.start_of_ctc}
                                    </td>
                                    <td style={{ fontWeight: 700, color: 'var(--success-color)', fontSize: '1rem' }}>
                                        {formatCurrency(item.ctc_amt)}
                                    </td>
                                    <td>
                                        <Link 
                                            to={`/employee/${item.emp_id}`}
                                            className="btn btn-secondary"
                                            style={{ padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}
                                        >
                                            View CTC History
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                        No active payroll records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default PayrollOverview;
