import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

const EmployeeForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        emp_id: '',
        fname: '',
        mname: '',
        lname: '',
        start_date: '',
        end_date: '',
        status: 'ACTIVE',
        // Reg Info
        reg_info: {
            pan: '',
            aadhaar: '',
            uan_epf_acct_no: '',
            esi: ''
        },
        // Bank Info
        bank_info: {
            bank_acct_no: '',
            ifsc_code: '',
            branch_name: '',
            bank_name: ''
        }
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            fetchEmployee();
        }
    }, [id]);

    const fetchEmployee = async () => {
        try {
            const response = await api.get(`employees/${id}/profile/`);
            const data = response.data;
            setFormData({
                ...data,
                reg_info: data.reg_info || { pan: '', aadhaar: '', uan_epf_acct_no: '', esi: '' },
                bank_info: data.bank_info || { bank_acct_no: '', ifsc_code: '', branch_name: '', bank_name: '' }
            });
        } catch (err) {
            setError('Failed to fetch employee details');
        }
    };

    const handleChange = (e, section = null) => {
        const { name, value } = e.target;
        if (section) {
            setFormData(prev => ({
                ...prev,
                [section]: {
                    ...prev[section],
                    [name]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isEdit) {
                await api.put(`employees/${id}/`, formData);
            } else {
                await api.post('employees/', formData);
            }
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.detail || 'An error occurred. Please check your inputs.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1>{isEdit ? 'Edit Employee' : 'Create Employee'}</h1>

            {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', padding: '1rem', background: '#fee2e2', borderRadius: 'var(--radius)' }}>{error}</div>}

            <form onSubmit={handleSubmit}>
                {/* Master Info */}
                <div className="card">
                    <div className="card-header">
                        <h2>Personal Details</h2>
                    </div>
                    <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label>Employee ID *</label>
                            <input
                                type="text" name="emp_id" required
                                value={formData.emp_id} onChange={handleChange}
                                disabled={isEdit}
                            />
                        </div>
                        <div>
                            <label>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange}>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                        <div>
                            <label>First Name *</label>
                            <input type="text" name="fname" required value={formData.fname} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Middle Name</label>
                            <input type="text" name="mname" value={formData.mname} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Last Name *</label>
                            <input type="text" name="lname" required value={formData.lname} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Start Date *</label>
                            <input type="date" name="start_date" required value={formData.start_date} onChange={handleChange} />
                        </div>
                    </div>
                </div>

                {/* Reg Info */}
                <div className="card">
                    <div className="card-header">
                        <h2>Registration Details</h2>
                    </div>
                    <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label>PAN Number</label>
                            <input type="text" name="pan" value={formData.reg_info.pan} onChange={(e) => handleChange(e, 'reg_info')} />
                        </div>
                        <div>
                            <label>Aadhaar Number</label>
                            <input type="text" name="aadhaar" value={formData.reg_info.aadhaar} onChange={(e) => handleChange(e, 'reg_info')} />
                        </div>
                        <div>
                            <label>UAN / EPF Account</label>
                            <input type="text" name="uan_epf_acct_no" value={formData.reg_info.uan_epf_acct_no} onChange={(e) => handleChange(e, 'reg_info')} />
                        </div>
                        <div>
                            <label>ESI Number</label>
                            <input type="text" name="esi" value={formData.reg_info.esi} onChange={(e) => handleChange(e, 'reg_info')} />
                        </div>
                    </div>
                </div>

                {/* Bank Info */}
                <div className="card">
                    <div className="card-header">
                        <h2>Bank Details</h2>
                    </div>
                    <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label>Bank Name</label>
                            <input type="text" name="bank_name" value={formData.bank_info.bank_name} onChange={(e) => handleChange(e, 'bank_info')} />
                        </div>
                        <div>
                            <label>Branch Name</label>
                            <input type="text" name="branch_name" value={formData.bank_info.branch_name} onChange={(e) => handleChange(e, 'bank_info')} />
                        </div>
                        <div>
                            <label>Account Number</label>
                            <input type="text" name="bank_acct_no" value={formData.bank_info.bank_acct_no} onChange={(e) => handleChange(e, 'bank_info')} />
                        </div>
                        <div>
                            <label>IFSC Code</label>
                            <input type="text" name="ifsc_code" value={formData.bank_info.ifsc_code} onChange={(e) => handleChange(e, 'bank_info')} />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Saving...' : (isEdit ? 'Update Employee' : 'Create Employee')}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EmployeeForm;
