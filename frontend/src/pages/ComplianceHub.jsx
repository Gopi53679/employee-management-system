import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaCheckCircle, FaClock, FaHourglassHalf, FaExternalLinkAlt } from 'react-icons/fa';
import api from '../api';
import { useToast } from '../context/ToastContext';

const ComplianceHub = () => {
    const { showToast } = useToast();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [verifyingId, setVerifyingId] = useState(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const fetchCompliance = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;
            const res = await api.get('compliance/', { params });
            const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
            setRecords(data);
        } catch (err) {
            console.error('Failed to fetch compliance records:', err);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchCompliance();
    }, [fetchCompliance]);

    const handleVerify = async (docId) => {
        try {
            setVerifyingId(docId);
            const res = await api.post(`compliance/${docId}/verify/`);
            showToast(res.data.message || 'Document marked as verified!', 'success');
            setRecords(prev => prev.map(r => r.id === docId ? { ...r, status: 'VERIFIED' } : r));
        } catch (err) {
            console.error('Failed to verify document:', err);
            showToast('Failed to verify document. Please try again.', 'error');
        } finally {
            setVerifyingId(null);
        }
    };

    const filtered = records.filter(r => {
        const query = search.toLowerCase();
        return (
            r.emp_id.toLowerCase().includes(query) ||
            r.emp_name.toLowerCase().includes(query) ||
            r.comp_type.toLowerCase().includes(query)
        );
    });

    const getStatusBadge = (status) => {
        switch (status) {
            case 'VERIFIED':
                return <span className="badge badge-active"><FaCheckCircle style={{ marginRight: '4px' }} /> Verified</span>;
            case 'SUBMITTED':
                return <span className="badge badge-info"><FaHourglassHalf style={{ marginRight: '4px' }} /> Submitted</span>;
            case 'PENDING':
                return <span className="badge badge-warning"><FaClock style={{ marginRight: '4px' }} /> Pending</span>;
            case 'REJECTED':
                return <span className="badge badge-danger">Rejected</span>;
            default:
                return <span className="badge">{status}</span>;
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Compliance Hub</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                        Track and verify mandatory employee documents across the organization.
                    </p>
                </div>
                <div className="flex gap-2">
                    <span className="badge badge-info" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        {records.length} Documents Tracked
                    </span>
                </div>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem' }}>
                <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ position: 'relative', flex: '1', minWidth: '220px', maxWidth: '400px' }}>
                        <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Search by Employee or Document..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: '38px' }}
                        />
                    </div>

                    <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                        {['', 'VERIFIED', 'SUBMITTED', 'PENDING'].map(st => (
                            <button
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                className={`btn ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
                                style={{ padding: '0.4rem 0.85rem', fontSize: '0.825rem' }}
                            >
                                {st === '' ? 'All Status' : st}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    Loading compliance documents...
                </div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Document Type</th>
                                <th>Verification Status</th>
                                <th>Attachment</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(item => (
                                <tr key={item.id}>
                                    <td>
                                        <div>
                                            <Link to={`/employee/${item.emp_id}`} style={{ fontWeight: 600, color: 'var(--primary-color)' }}>
                                                {item.emp_name}
                                            </Link>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                {item.emp_id} · <span className={item.emp_status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'} style={{ fontSize: '0.7rem', padding: '1px 5px' }}>{item.emp_status}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 500 }}>
                                        {item.comp_type}
                                    </td>
                                    <td>
                                        {getStatusBadge(item.status)}
                                    </td>
                                    <td>
                                        {item.doc_url ? (
                                            <a 
                                                href={item.doc_url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                style={{ color: 'var(--primary-color)', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                            >
                                                <span>View File</span> <FaExternalLinkAlt size={10} />
                                            </a>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No URL</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="flex gap-2 items-center">
                                            {item.status !== 'VERIFIED' && (
                                                <button 
                                                    onClick={() => handleVerify(item.id)}
                                                    disabled={verifyingId === item.id}
                                                    className="btn btn-primary" 
                                                    style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                                    title="Quick-verify document"
                                                >
                                                    <FaCheckCircle size={10} />
                                                    <span>{verifyingId === item.id ? 'Verifying...' : 'Approve'}</span>
                                                </button>
                                            )}
                                            <Link 
                                                to={`/employee/${item.emp_id}`} 
                                                className="btn btn-secondary" 
                                                style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                                            >
                                                Profile
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                        No matching compliance records found.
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

export default ComplianceHub;
