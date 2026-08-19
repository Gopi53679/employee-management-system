import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Profile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // New Entry States
    const [showCtcForm, setShowCtcForm] = useState(false);
    const [ctcForm, setCtcForm] = useState({
        int_title: '', ext_title: '', main_level: '', sub_level: '',
        start_of_ctc: '', ctc_amt: ''
    });

    const [showCompForm, setShowCompForm] = useState(false);
    const [compForm, setCompForm] = useState({
        comp_type: '', status: 'PENDING', doc_url: ''
    });

    useEffect(() => {
        fetchProfile();
    }, [id]);

    const fetchProfile = async () => {
        try {
            const response = await api.get(`employees/${id}/profile/`);
            setEmployee(response.data);
        } catch (error) {
            console.error("Failed to fetch profile");
        } finally {
            setLoading(false);
        }
    };

    const handleExit = async () => {
        if (window.confirm("Are you sure you want to mark this employee as Exited?")) {
            try {
                await api.post(`employees/${id}/exit/`, { end_date: new Date().toISOString().split('T')[0] });
                fetchProfile();
            } catch (error) {
                alert("Failed to exit employee");
            }
        }
    };

    const handleAddCtc = async (e) => {
        e.preventDefault();
        try {
            await api.post(`employees/${id}/ctc/`, ctcForm);
            setShowCtcForm(false);
            fetchProfile();
        } catch (error) {
            alert("Failed to add CTC record");
        }
    };

    const handleAddComp = async (e) => {
        e.preventDefault();
        try {
            await api.post(`employees/${id}/compliance/`, compForm);
            setShowCompForm(false);
            fetchProfile();
        } catch (error) {
            alert("Failed to add compliance record");
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!employee) return <div>Employee not found</div>;

    return (
        <div>
            <div className="flex justify-between items-start" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>{employee.fname} {employee.lname}</h1>
                    <div className="flex gap-2">
                        <span className="badge" style={{ background: '#e2e8f0' }}>{employee.emp_id}</span>
                        <span className={`badge ${employee.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>{employee.status}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link to={`/edit/${employee.emp_id}`} className="btn btn-secondary">Edit Profile</Link>
                    {employee.status === 'ACTIVE' && (
                        <button onClick={handleExit} className="btn btn-danger">Exit Employee</button>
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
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
                        <div className="card-header"><h2>Bank Details</h2></div>
                        {employee.bank_info ? (
                            <div className="grid" style={{ gap: '0.75rem' }}>
                                <p><strong>Bank:</strong> {employee.bank_info.bank_name}</p>
                                <p><strong>Branch:</strong> {employee.bank_info.branch_name}</p>
                                <p><strong>Account No:</strong> {employee.bank_info.bank_acct_no}</p>
                                <p><strong>IFSC:</strong> {employee.bank_info.ifsc_code}</p>
                            </div>
                        ) : <p>No bank details added.</p>}
                    </div>

                    <div className="card">
                        <div className="card-header"><h2>Registration IDs</h2></div>
                        {employee.reg_info ? (
                            <div className="grid" style={{ gap: '0.75rem' }}>
                                <p><strong>PAN:</strong> {employee.reg_info.pan}</p>
                                <p><strong>Aadhaar:</strong> {employee.reg_info.aadhaar}</p>
                                <p><strong>UAN/EPF:</strong> {employee.reg_info.uan_epf_acct_no}</p>
                                <p><strong>ESI:</strong> {employee.reg_info.esi}</p>
                            </div>
                        ) : <p>No registration details added.</p>}
                    </div>
                </div>
            )}

            {activeTab === 'ctc' && (
                <div className="card">
                    <div className="card-header">
                        <h2>CTC History</h2>
                        <button className="btn btn-primary" onClick={() => setShowCtcForm(!showCtcForm)}>+ Add Record</button>
                    </div>

                    {showCtcForm && (
                        <form onSubmit={handleAddCtc} style={{ background: '#f8fafc', padding: '1rem', marginBottom: '1rem', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <input placeholder="Internal Title" required value={ctcForm.int_title} onChange={e => setCtcForm({ ...ctcForm, int_title: e.target.value })} />
                                <input placeholder="External Title" required value={ctcForm.ext_title} onChange={e => setCtcForm({ ...ctcForm, ext_title: e.target.value })} />
                                <input placeholder="Main Level" required value={ctcForm.main_level} onChange={e => setCtcForm({ ...ctcForm, main_level: e.target.value })} />
                                <input placeholder="Sub Level" required value={ctcForm.sub_level} onChange={e => setCtcForm({ ...ctcForm, sub_level: e.target.value })} />
                                <input type="date" required value={ctcForm.start_of_ctc} onChange={e => setCtcForm({ ...ctcForm, start_of_ctc: e.target.value })} />
                                <input type="number" placeholder="CTC Amount" required value={ctcForm.ctc_amt} onChange={e => setCtcForm({ ...ctcForm, ctc_amt: e.target.value })} />
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="btn btn-primary">Save</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCtcForm(false)}>Cancel</button>
                            </div>
                        </form>
                    )}

                    <table>
                        <thead>
                            <tr>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Title (Int/Ext)</th>
                                <th>Level</th>
                                <th>CTC Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employee.ctc_history.map((record, i) => (
                                <tr key={i}>
                                    <td>{record.start_of_ctc}</td>
                                    <td>{record.end_of_ctc || '-'}</td>
                                    <td>{record.int_title} / {record.ext_title}</td>
                                    <td>{record.main_level} - {record.sub_level}</td>
                                    <td>₹ {parseFloat(record.ctc_amt).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'compliance' && (
                <div className="card">
                    <div className="card-header">
                        <h2>Compliance Documents</h2>
                        <button className="btn btn-primary" onClick={() => setShowCompForm(!showCompForm)}>+ Add Document</button>
                    </div>

                    {showCompForm && (
                        <form onSubmit={handleAddComp} style={{ background: '#f8fafc', padding: '1rem', marginBottom: '1rem', borderRadius: 'var(--radius)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <input placeholder="Document Type (e.g. Address Proof)" required value={compForm.comp_type} onChange={e => setCompForm({ ...compForm, comp_type: e.target.value })} />
                                <select value={compForm.status} onChange={e => setCompForm({ ...compForm, status: e.target.value })}>
                                    <option value="PENDING">Pending</option>
                                    <option value="SUBMITTED">Submitted</option>
                                    <option value="VERIFIED">Verified</option>
                                    <option value="REJECTED">Rejected</option>
                                </select>
                                <input placeholder="Document URL" style={{ gridColumn: 'span 2' }} value={compForm.doc_url} onChange={e => setCompForm({ ...compForm, doc_url: e.target.value })} />
                            </div>
                            <div className="flex gap-2">
                                <button type="submit" className="btn btn-primary">Save</button>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCompForm(false)}>Cancel</button>
                            </div>
                        </form>
                    )}

                    <table>
                        <thead>
                            <tr>
                                <th>Document Type</th>
                                <th>Status</th>
                                <th>URL</th>
                            </tr>
                        </thead>
                        <tbody>
                            {employee.compliance_records.map((record, i) => (
                                <tr key={i}>
                                    <td>{record.comp_type}</td>
                                    <td>
                                        <span className={`badge ${record.status === 'VERIFIED' ? 'badge-active' : 'badge-inactive'}`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td>
                                        {record.doc_url ? <a href={record.doc_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary-color)' }}>View</a> : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Profile;
