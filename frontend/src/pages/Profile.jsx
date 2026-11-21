import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import api from '../api';
import { useToast } from '../context/ToastContext';

const Profile = () => {
    const { id } = useParams();
    const { showToast } = useToast();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [revealPII, setRevealPII] = useState(false);

    // New Entry States
    const [showCtcForm, setShowCtcForm] = useState(false);
    const [ctcForm, setCtcForm] = useState({
        int_title: '', ext_title: '', main_level: 'L2', sub_level: 'A',
        start_of_ctc: '', ctc_amt: ''
    });

    const [showCompForm, setShowCompForm] = useState(false);
    const [compForm, setCompForm] = useState({
        comp_type: '', status: 'PENDING', doc_url: ''
    });

    const fetchProfile = useCallback(async () => {
        try {
            const response = await api.get(`employees/${id}/profile/`);
            setEmployee(response.data);
        } catch {
            console.error("Failed to fetch profile");
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleExit = async () => {
        if (window.confirm("Are you sure you want to offboard this employee and mark them as Inactive?")) {
            try {
                await api.post(`employees/${id}/exit/`, { end_date: new Date().toISOString().split('T')[0] });
                showToast(`Employee ${employee.fname} ${employee.lname} marked as Offboarded.`, 'success');
                fetchProfile();
            } catch {
                showToast("Failed to offboard employee", 'error');
            }
        }
    };

    const handleAddCtc = async (e) => {
        e.preventDefault();
        try {
            await api.post(`employees/${id}/ctc/`, ctcForm);
            showToast("New CTC compensation record added successfully!", 'success');
            setShowCtcForm(false);
            fetchProfile();
        } catch {
            showToast("Failed to add CTC record", 'error');
        }
    };

    const handleAddComp = async (e) => {
        e.preventDefault();
        try {
            await api.post(`employees/${id}/compliance/`, compForm);
            showToast("Compliance document added successfully!", 'success');
            setShowCompForm(false);
            fetchProfile();
        } catch {
            showToast("Failed to add compliance record", 'error');
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                Loading employee profile...
            </div>
        );
    }

    if (!employee) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
                <h2>Employee not found</h2>
                <Link to="/directory" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                    Return to Directory
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-start" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>{employee.fname} {employee.lname}</h1>
                    <div className="flex gap-2">
                        <span className="badge" style={{ background: 'var(--surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                            {employee.emp_id}
                        </span>
                        <span className={`badge ${employee.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>
                            {employee.status}
                        </span>
                    </div>
                </div>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                    <Link to="/directory" className="btn btn-secondary">← Back to Directory</Link>
                    <Link to={`/edit/${employee.emp_id}`} className="btn btn-secondary">Edit Profile</Link>
                    {employee.status === 'ACTIVE' && (
                        <button onClick={handleExit} className="btn btn-danger">Offboard Employee</button>
                    )}
                </div>
            </div>

            <div className="flex gap-4" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                {['overview', 'ctc', 'compliance'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderBottom: activeTab === tab ? '2px solid var(--primary-color)' : 'none',
                            fontWeight: 500,
                            color: activeTab === tab ? 'var(--primary-color)' : 'var(--text-secondary)',
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    <div className="card">
                        <div className="card-header"><h2>Personal Info</h2></div>
                        <div className="grid" style={{ gap: '0.75rem' }}>
                            <p><strong>First Name:</strong> {employee.fname}</p>
                            <p><strong>Middle Name:</strong> {employee.mname || '-'}</p>
                            <p><strong>Last Name:</strong> {employee.lname}</p>
                            <p><strong>Start Date:</strong> {employee.start_date}</p>
                            <p><strong>End Date:</strong> {employee.end_date || '-'}</p>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header flex justify-between items-center">
                            <h2>Bank Details</h2>
                            <button
                                type="button"
                                onClick={() => setRevealPII(!revealPII)}
                                className="btn btn-secondary"
                                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                                {revealPII ? <FaEyeSlash size={11} /> : <FaEye size={11} />}
                                <span>{revealPII ? 'Mask' : 'Reveal'}</span>
                            </button>
                        </div>
                        {employee.bank_info ? (
                            <div className="grid" style={{ gap: '0.75rem' }}>
                                <p><strong>Bank:</strong> {employee.bank_info.bank_name}</p>
                                <p><strong>Branch:</strong> {employee.bank_info.branch_name}</p>
                                <p>
                                    <strong>Account No:</strong>{' '}
                                    <span style={{ fontFamily: 'monospace' }}>
                                        {revealPII ? employee.bank_info.bank_acct_no : (employee.bank_info.masked_bank_acct_no || employee.bank_info.bank_acct_no)}
                                    </span>
                                </p>
                                <p><strong>IFSC:</strong> {employee.bank_info.ifsc_code}</p>
                            </div>
                        ) : <p>No bank details added.</p>}
                    </div>

                    <div className="card">
                        <div className="card-header flex justify-between items-center">
                            <h2>Statutory & Tax Details</h2>
                            <button
                                type="button"
                                onClick={() => setRevealPII(!revealPII)}
                                className="btn btn-secondary"
                                style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                                {revealPII ? <FaEyeSlash size={11} /> : <FaEye size={11} />}
                                <span>{revealPII ? 'Mask' : 'Reveal'}</span>
                            </button>
                        </div>
                        {employee.reg_info ? (
                            <div className="grid" style={{ gap: '0.75rem' }}>
                                <p>
                                    <strong>PAN:</strong>{' '}
                                    <span style={{ fontFamily: 'monospace' }}>
                                        {revealPII ? employee.reg_info.pan : (employee.reg_info.masked_pan || employee.reg_info.pan)}
                                    </span>
                                </p>
                                <p>
                                    <strong>Aadhaar:</strong>{' '}
                                    <span style={{ fontFamily: 'monospace' }}>
                                        {revealPII ? employee.reg_info.aadhaar : (employee.reg_info.masked_aadhaar || employee.reg_info.aadhaar)}
                                    </span>
                                </p>
                                <p><strong>UAN/EPF:</strong> {employee.reg_info.uan_epf_acct_no || '-'}</p>
                                <p><strong>ESI:</strong> {employee.reg_info.esi || '-'}</p>
                            </div>
                        ) : <p>No registration details added.</p>}
                    </div>
                </div>
            )}

            {activeTab === 'ctc' && (
                <div className="card">
                    <div className="card-header flex justify-between items-center">
                        <h2>CTC History</h2>
                        <button className="btn btn-primary" onClick={() => setShowCtcForm(!showCtcForm)}>
                            {showCtcForm ? 'Cancel' : '+ Add Record'}
                        </button>
                    </div>

                    {showCtcForm && (
                        <form onSubmit={handleAddCtc} style={{ background: 'var(--surface-hover)', padding: '1.25rem', marginBottom: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Internal Title</label>
                                    <input placeholder="e.g. Senior Software Engineer" required value={ctcForm.int_title} onChange={e => setCtcForm({ ...ctcForm, int_title: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>External Title</label>
                                    <input placeholder="e.g. Lead Developer" required value={ctcForm.ext_title} onChange={e => setCtcForm({ ...ctcForm, ext_title: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Career Band (Job Level)</label>
                                    <select required value={ctcForm.main_level} onChange={e => setCtcForm({ ...ctcForm, main_level: e.target.value })}>
                                        <option value="L1">L1 — Entry Level / Associate</option>
                                        <option value="L2">L2 — Professional / Mid-Level</option>
                                        <option value="L3">L3 — Senior Specialist / Tech Lead</option>
                                        <option value="L4">L4 — Staff / Principal / Manager</option>
                                        <option value="L5">L5 — Director / VP / Executive</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Sub-Grade / Step</label>
                                    <select required value={ctcForm.sub_level} onChange={e => setCtcForm({ ...ctcForm, sub_level: e.target.value })}>
                                        <option value="A">Grade A</option>
                                        <option value="B">Grade B</option>
                                        <option value="C">Grade C</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Effective Date</label>
                                    <input type="date" required value={ctcForm.start_of_ctc} onChange={e => setCtcForm({ ...ctcForm, start_of_ctc: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Annual CTC (INR)</label>
                                    <input type="number" placeholder="e.g. 1500000" min="0" required value={ctcForm.ctc_amt} onChange={e => setCtcForm({ ...ctcForm, ctc_amt: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="btn btn-primary">Save Record</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCtcForm(false)}>Cancel</button>
                            </div>
                        </form>
                    )}

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Title (Int/Ext)</th>
                                    <th>Career Band & Grade</th>
                                    <th>CTC Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employee.ctc_history && employee.ctc_history.map((record, i) => (
                                    <tr key={i}>
                                        <td>{record.start_of_ctc}</td>
                                        <td>{record.end_of_ctc || '-'}</td>
                                        <td>{record.int_title} / {record.ext_title}</td>
                                        <td>{record.main_level} - {record.sub_level}</td>
                                        <td>₹ {parseFloat(record.ctc_amt).toLocaleString()}</td>
                                    </tr>
                                ))}
                                {(!employee.ctc_history || employee.ctc_history.length === 0) && (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                            No CTC history records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'compliance' && (
                <div className="card">
                    <div className="card-header flex justify-between items-center">
                        <h2>Compliance Documents</h2>
                        <button className="btn btn-primary" onClick={() => setShowCompForm(!showCompForm)}>
                            {showCompForm ? 'Cancel' : '+ Add Document'}
                        </button>
                    </div>

                    {showCompForm && (
                        <form onSubmit={handleAddComp} style={{ background: 'var(--surface-hover)', padding: '1.25rem', marginBottom: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Document Type</label>
                                    <input placeholder="e.g. Address Proof, Degree Certificate" required value={compForm.comp_type} onChange={e => setCompForm({ ...compForm, comp_type: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Status</label>
                                    <select value={compForm.status} onChange={e => setCompForm({ ...compForm, status: e.target.value })}>
                                        <option value="PENDING">Pending</option>
                                        <option value="SUBMITTED">Submitted</option>
                                        <option value="VERIFIED">Verified</option>
                                        <option value="REJECTED">Rejected</option>
                                    </select>
                                </div>
                                <div style={{ gridColumn: 'span 2' }}>
                                    <label style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.25rem' }}>Document URL / Cloud Link</label>
                                    <input placeholder="https://..." value={compForm.doc_url} onChange={e => setCompForm({ ...compForm, doc_url: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="btn btn-primary">Save Document</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCompForm(false)}>Cancel</button>
                            </div>
                        </form>
                    )}

                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Document Type</th>
                                    <th>Status</th>
                                    <th>URL</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employee.compliance_records && employee.compliance_records.map((record, i) => (
                                    <tr key={i}>
                                        <td>{record.comp_type}</td>
                                        <td>
                                            <span className={`badge ${record.status === 'VERIFIED' ? 'badge-active' : 'badge-inactive'}`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td>
                                            {record.doc_url ? (
                                                <a href={record.doc_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)' }}>
                                                    View
                                                </a>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                ))}
                                {(!employee.compliance_records || employee.compliance_records.length === 0) && (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                            No compliance records attached.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
