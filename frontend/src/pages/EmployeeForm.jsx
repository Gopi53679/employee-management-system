import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { 
    FaUser, 
    FaBriefcase, 
    FaIdCard, 
    FaUniversity, 
    FaCheckCircle, 
    FaArrowRight, 
    FaArrowLeft, 
    FaSave,
    FaTimesCircle
} from 'react-icons/fa';
import api from '../api';
import { useToast } from '../context/ToastContext';

const STEPS = [
    { id: 1, title: 'Personal Info', subtitle: 'Name, ID & Dates', icon: FaUser },
    { id: 2, title: 'Role & Compensation', subtitle: 'Title, Band & CTC', icon: FaBriefcase },
    { id: 3, title: 'Statutory & Tax', subtitle: 'PAN, Aadhaar & EPF', icon: FaIdCard },
    { id: 4, title: 'Bank Details', subtitle: 'Account & Summary', icon: FaUniversity },
];

const EmployeeForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const isEdit = !!id;

    const [activeStep, setActiveStep] = useState(1);
    const [formData, setFormData] = useState({
        emp_id: '',
        fname: '',
        mname: '',
        lname: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        status: 'ACTIVE',
        // Job Role & CTC Placement
        initial_ctc: {
            int_title: '',
            ext_title: '',
            main_level: 'L2',
            sub_level: 'A',
            ctc_amt: ''
        },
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

    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchNextId = useCallback(async () => {
        try {
            const res = await api.get('employees/next-id/');
            if (res.data?.next_emp_id) {
                setFormData(prev => ({ ...prev, emp_id: res.data.next_emp_id }));
            }
        } catch (err) {
            console.error('Failed to fetch next employee ID:', err);
        }
    }, []);

    const fetchEmployee = useCallback(async () => {
        try {
            const response = await api.get(`employees/${id}/profile/`);
            const data = response.data;
            const latestCtc = data.ctc_history && data.ctc_history.length > 0 ? data.ctc_history[0] : null;

            setFormData({
                ...data,
                initial_ctc: latestCtc ? {
                    int_title: latestCtc.int_title || '',
                    ext_title: latestCtc.ext_title || '',
                    main_level: latestCtc.main_level || 'L2',
                    sub_level: latestCtc.sub_level || 'A',
                    ctc_amt: latestCtc.ctc_amt || ''
                } : {
                    int_title: '',
                    ext_title: '',
                    main_level: 'L2',
                    sub_level: 'A',
                    ctc_amt: ''
                },
                reg_info: data.reg_info || { pan: '', aadhaar: '', uan_epf_acct_no: '', esi: '' },
                bank_info: data.bank_info || { bank_acct_no: '', ifsc_code: '', branch_name: '', bank_name: '' }
            });
        } catch {
            setError('Failed to fetch employee details');
        }
    }, [id]);

    useEffect(() => {
        if (isEdit) {
            fetchEmployee();
        } else {
            fetchNextId();
        }
    }, [isEdit, fetchEmployee, fetchNextId]);

    const handleChange = (e, section = null) => {
        let { name, value } = e.target;

        // Auto uppercase for PAN and IFSC
        if (name === 'pan' || name === 'ifsc_code') {
            value = value.toUpperCase();
        }

        // Clear field-specific error as user types
        const errorKey = section ? `${section}.${name}` : name;
        if (fieldErrors[errorKey]) {
            setFieldErrors(prev => {
                const next = { ...prev };
                delete next[errorKey];
                return next;
            });
        }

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

    const validateForm = () => {
        const errors = {};

        // Required Step 1 checks
        if (!formData.emp_id?.trim()) errors['emp_id'] = 'Employee ID is required';
        if (!formData.fname?.trim()) errors['fname'] = 'First Name is required';
        if (!formData.lname?.trim()) errors['lname'] = 'Last Name is required';
        if (!formData.start_date) errors['start_date'] = 'Start Date is required';

        // PAN validation: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)
        if (formData.reg_info.pan) {
            const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
            if (!panRegex.test(formData.reg_info.pan.trim())) {
                errors['reg_info.pan'] = 'PAN format must be 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)';
            }
        }

        // Aadhaar validation: 12 digits
        if (formData.reg_info.aadhaar) {
            const aadhaarRegex = /^\d{12}$/;
            if (!aadhaarRegex.test(formData.reg_info.aadhaar.trim())) {
                errors['reg_info.aadhaar'] = 'Aadhaar must be exactly 12 digits';
            }
        }

        // IFSC validation: 4 letters, '0', 6 alphanumeric characters
        if (formData.bank_info.ifsc_code) {
            const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
            if (!ifscRegex.test(formData.bank_info.ifsc_code.trim())) {
                errors['bank_info.ifsc_code'] = 'IFSC format: 4 uppercase letters, 0, then 6 characters (e.g., SBIN0001234)';
            }
        }

        return errors;
    };

    const parseDrfErrors = (data) => {
        const messages = [];
        const traverse = (obj, prefix = '') => {
            if (typeof obj === 'string') {
                messages.push(`${prefix ? prefix + ': ' : ''}${obj}`);
            } else if (Array.isArray(obj)) {
                obj.forEach(item => traverse(item, prefix));
            } else if (typeof obj === 'object' && obj !== null) {
                Object.keys(obj).forEach(key => {
                    const formattedKey = key.replace(/_/g, ' ').toUpperCase();
                    traverse(obj[key], prefix ? `${prefix} -> ${formattedKey}` : formattedKey);
                });
            }
        };
        traverse(data);
        return messages.join(' | ');
    };

    const handleNextStep = () => {
        setError('');
        // Validate current step before advancing
        if (activeStep === 1) {
            if (!formData.emp_id || !formData.fname || !formData.lname || !formData.start_date) {
                setError('Please provide Employee ID, First Name, Last Name, and Start Date before continuing.');
                return;
            }
        } else if (activeStep === 3) {
            if (formData.reg_info.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.reg_info.pan.trim())) {
                setError('Please enter a valid 10-character PAN number (e.g., ABCDE1234F).');
                return;
            }
            if (formData.reg_info.aadhaar && !/^\d{12}$/.test(formData.reg_info.aadhaar.trim())) {
                setError('Aadhaar must be exactly 12 digits.');
                return;
            }
        }
        setActiveStep(prev => Math.min(4, prev + 1));
    };

    const handlePrevStep = () => {
        setError('');
        setActiveStep(prev => Math.max(1, prev - 1));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError('');

        const clientErrors = validateForm();
        if (Object.keys(clientErrors).length > 0) {
            setFieldErrors(clientErrors);
            // Automatically navigate to the tab with errors
            if (clientErrors['emp_id'] || clientErrors['fname'] || clientErrors['lname'] || clientErrors['start_date']) {
                setActiveStep(1);
            } else if (clientErrors['reg_info.pan'] || clientErrors['reg_info.aadhaar']) {
                setActiveStep(3);
            } else if (clientErrors['bank_info.ifsc_code']) {
                setActiveStep(4);
            }
            setError('Please correct the highlighted validation errors before saving.');
            return;
        }

        setLoading(true);

        try {
            if (isEdit) {
                await api.put(`employees/${id}/`, formData);
                showToast(`Employee ${formData.fname} ${formData.lname} (${formData.emp_id}) updated successfully!`, 'success');
            } else {
                await api.post('employees/', formData);
                showToast(`Employee ${formData.fname} ${formData.lname} (${formData.emp_id}) created successfully!`, 'success');
            }
            navigate('/directory');
        } catch (err) {
            console.error(err);
            if (err.response?.data) {
                const formatted = parseDrfErrors(err.response.data);
                setError(formatted || 'An error occurred. Please check your inputs.');
            } else {
                setError('Network error or server unavailable.');
            }
        } finally {
            setLoading(false);
        }
    };

    // Step completion checks for visual indicators
    const isStep1Done = Boolean(formData.emp_id && formData.fname && formData.lname && formData.start_date);
    const isStep2Done = Boolean(formData.initial_ctc.ext_title || formData.initial_ctc.ctc_amt);
    const isStep3Done = Boolean(formData.reg_info.pan || formData.reg_info.aadhaar);
    const isStep4Done = Boolean(formData.bank_info.bank_name || formData.bank_info.bank_acct_no);

    const stepStatuses = {
        1: isStep1Done,
        2: isStep2Done,
        3: isStep3Done,
        4: isStep4Done,
    };

    // Check if a step has active errors
    const stepHasErrors = {
        1: Boolean(fieldErrors['emp_id'] || fieldErrors['fname'] || fieldErrors['lname'] || fieldErrors['start_date']),
        2: false,
        3: Boolean(fieldErrors['reg_info.pan'] || fieldErrors['reg_info.aadhaar']),
        4: Boolean(fieldErrors['bank_info.ifsc_code']),
    };

    return (
        <div style={{ maxWidth: '880px', margin: '0 auto', paddingBottom: '2rem' }}>
            {/* Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>{isEdit ? `Edit Employee (${formData.emp_id})` : 'Add New Employee'}</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Step {activeStep} of 4: {STEPS[activeStep - 1].title} — {STEPS[activeStep - 1].subtitle}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link to="/directory" className="btn btn-secondary">
                        ← Back to Directory
                    </Link>
                    {isStep1Done && (
                        <button 
                            type="button" 
                            onClick={handleSubmit} 
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                            <FaSave size={12} />
                            <span>{loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Quick Save')}</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Stepper Progress Tabs */}
            <div className="card" style={{ padding: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                    {STEPS.map((step) => {
                        const Icon = step.icon;
                        const isActive = activeStep === step.id;
                        const isDone = stepStatuses[step.id];
                        const hasError = stepHasErrors[step.id];

                        let badgeBg = 'var(--surface-hover)';
                        let badgeColor = 'var(--text-secondary)';
                        let borderColor = 'var(--border-color)';

                        if (isActive) {
                            badgeBg = 'var(--primary-color)';
                            badgeColor = '#ffffff';
                            borderColor = 'var(--primary-color)';
                        } else if (hasError) {
                            badgeBg = '#fee2e2';
                            badgeColor = 'var(--danger-color)';
                            borderColor = 'var(--danger-color)';
                        } else if (isDone) {
                            badgeBg = 'rgba(16, 185, 129, 0.12)';
                            badgeColor = '#10b981';
                            borderColor = '#10b981';
                        }

                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => setActiveStep(step.id)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0.65rem 0.5rem',
                                    borderRadius: 'var(--radius)',
                                    border: `1.5px solid ${borderColor}`,
                                    background: isActive ? 'var(--surface-hover)' : 'transparent',
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    transition: 'all 0.2s ease',
                                    position: 'relative'
                                }}
                            >
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    backgroundColor: badgeBg,
                                    color: badgeColor,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '0.35rem',
                                    fontSize: '0.85rem',
                                    fontWeight: 700
                                }}>
                                    {hasError ? <FaTimesCircle size={14} /> : (isDone && !isActive ? <FaCheckCircle size={14} /> : <Icon size={13} />)}
                                </div>
                                <span style={{
                                    fontSize: '0.825rem',
                                    fontWeight: isActive ? 700 : 600,
                                    color: isActive ? 'var(--primary-color)' : 'var(--text-primary)',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    maxWidth: '100%'
                                }}>
                                    {step.id}. {step.title}
                                </span>
                                <span style={{
                                    fontSize: '0.7rem',
                                    color: 'var(--text-secondary)',
                                    display: 'none',
                                    marginTop: '2px'
                                }}>
                                    {step.subtitle}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Horizontal Progress Fill */}
                <div style={{ height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', marginTop: '0.75rem', overflow: 'hidden' }}>
                    <div style={{
                        height: '100%',
                        backgroundColor: 'var(--primary-color)',
                        width: `${(activeStep / 4) * 100}%`,
                        transition: 'width 0.3s ease'
                    }} />
                </div>
            </div>

            {error && (
                <div style={{ color: 'var(--danger-color)', marginBottom: '1.25rem', padding: '0.85rem 1rem', background: '#fee2e2', borderRadius: 'var(--radius)', border: '1px solid #fca5a5', fontSize: '0.875rem' }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* ================= STEP 1: PERSONAL DETAILS ================= */}
                {activeStep === 1 && (
                    <div className="card" style={{ animation: 'fadeIn 0.2s ease-in-out' }}>
                        <div className="card-header flex justify-between items-center">
                            <div>
                                <h2 style={{ margin: 0 }}>Step 1: Personal & Employment Information</h2>
                                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                                    Core identity and contract details required for employment records.
                                </p>
                            </div>
                            <span className="badge badge-info">Required Fields *</span>
                        </div>

                        <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem', marginTop: '1rem' }}>
                            <div>
                                <label>Employee ID *</label>
                                <input
                                    type="text" name="emp_id" required
                                    value={formData.emp_id} onChange={handleChange}
                                    disabled={isEdit}
                                    placeholder="e.g. EMP106"
                                    style={fieldErrors['emp_id'] ? { borderColor: 'var(--danger-color)' } : {}}
                                />
                                {!isEdit && (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Continuous sequential unique ID
                                    </span>
                                )}
                            </div>

                            <div>
                                <label>Employment Status</label>
                                <select name="status" value={formData.status} onChange={handleChange}>
                                    <option value="ACTIVE">Active (Currently Employed)</option>
                                    <option value="INACTIVE">Inactive (Exited / On Hold)</option>
                                </select>
                            </div>

                            <div>
                                <label>First Name *</label>
                                <input
                                    type="text" name="fname" required
                                    value={formData.fname} onChange={handleChange}
                                    placeholder="e.g. Rahul"
                                    style={fieldErrors['fname'] ? { borderColor: 'var(--danger-color)' } : {}}
                                />
                            </div>

                            <div>
                                <label>Middle Name</label>
                                <input
                                    type="text" name="mname"
                                    value={formData.mname} onChange={handleChange}
                                    placeholder="Optional"
                                />
                            </div>

                            <div>
                                <label>Last Name *</label>
                                <input
                                    type="text" name="lname" required
                                    value={formData.lname} onChange={handleChange}
                                    placeholder="e.g. Sharma"
                                    style={fieldErrors['lname'] ? { borderColor: 'var(--danger-color)' } : {}}
                                />
                            </div>

                            <div>
                                <label>Date of Joining (Start Date) *</label>
                                <input
                                    type="date" name="start_date" required
                                    value={formData.start_date} onChange={handleChange}
                                    style={fieldErrors['start_date'] ? { borderColor: 'var(--danger-color)' } : {}}
                                />
                            </div>

                            <div>
                                <label>End Date (Optional)</label>
                                <input
                                    type="date" name="end_date"
                                    value={formData.end_date} onChange={handleChange}
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Leave blank for permanent active staff
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= STEP 2: JOB ROLE & CTC ================= */}
                {activeStep === 2 && (
                    <div className="card" style={{ animation: 'fadeIn 0.2s ease-in-out' }}>
                        <div className="card-header flex justify-between items-center">
                            <div>
                                <h2 style={{ margin: 0 }}>Step 2: Job Role & Compensation Placement</h2>
                                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                                    Department seniority level, designations, and annual CTC for payroll tracking.
                                </p>
                            </div>
                            <span className="badge badge-active">Payroll Linked</span>
                        </div>

                        <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem', marginTop: '1rem' }}>
                            <div>
                                <label>Designation / Role Title *</label>
                                <input
                                    type="text"
                                    name="ext_title"
                                    value={formData.initial_ctc.ext_title}
                                    onChange={(e) => handleChange(e, 'initial_ctc')}
                                    placeholder="e.g. Senior Software Engineer"
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    External designation shown in directory
                                </span>
                            </div>

                            <div>
                                <label>Internal Title / Function</label>
                                <input
                                    type="text"
                                    name="int_title"
                                    value={formData.initial_ctc.int_title}
                                    onChange={(e) => handleChange(e, 'initial_ctc')}
                                    placeholder="e.g. Backend Platform Team"
                                />
                            </div>

                            <div>
                                <label>Career Band (Job Level) *</label>
                                <select
                                    name="main_level"
                                    value={formData.initial_ctc.main_level}
                                    onChange={(e) => handleChange(e, 'initial_ctc')}
                                >
                                    <option value="L1">L1 — Entry Level / Associate</option>
                                    <option value="L2">L2 — Professional / Mid-Level</option>
                                    <option value="L3">L3 — Senior Specialist / Tech Lead</option>
                                    <option value="L4">L4 — Staff / Principal / Manager</option>
                                    <option value="L5">L5 — Director / VP / Executive</option>
                                </select>
                            </div>

                            <div>
                                <label>Sub-Grade / Step</label>
                                <select
                                    name="sub_level"
                                    value={formData.initial_ctc.sub_level}
                                    onChange={(e) => handleChange(e, 'initial_ctc')}
                                >
                                    <option value="A">Grade A (Benchmark)</option>
                                    <option value="B">Grade B (Advanced)</option>
                                    <option value="C">Grade C (Senior)</option>
                                </select>
                            </div>

                            <div style={{ gridColumn: 'span 2' }}>
                                <label>Annual CTC (INR)</label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <input
                                        type="number"
                                        name="ctc_amt"
                                        value={formData.initial_ctc.ctc_amt}
                                        onChange={(e) => handleChange(e, 'initial_ctc')}
                                        placeholder="e.g. 1200000"
                                        min="0"
                                        step="1000"
                                        style={{ flex: 1 }}
                                    />
                                    {/* Quick helper chips */}
                                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                        {['600000', '1200000', '1800000', '2400000'].map(val => (
                                            <button
                                                key={val}
                                                type="button"
                                                onClick={() => setFormData(prev => ({
                                                    ...prev,
                                                    initial_ctc: { ...prev.initial_ctc, ctc_amt: val }
                                                }))}
                                                className="btn btn-secondary"
                                                style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                                            >
                                                ₹{parseInt(val) / 100000}L
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Annual Cost to Company in INR. Automatically updates the company-wide Payroll & CTC Overview.
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= STEP 3: REGISTRATION & IDENTITY ================= */}
                {activeStep === 3 && (
                    <div className="card" style={{ animation: 'fadeIn 0.2s ease-in-out' }}>
                        <div className="card-header flex justify-between items-center">
                            <div>
                                <h2 style={{ margin: 0 }}>Step 3: Statutory & Tax Identifiers</h2>
                                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                                    Government statutory compliance identifiers (PAN, Aadhaar, EPF, and ESI).
                                </p>
                            </div>
                            <span className="badge badge-warning">Confidential PII</span>
                        </div>

                        <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem', marginTop: '1rem' }}>
                            <div>
                                <label>PAN Number</label>
                                <input
                                    type="text" name="pan" maxLength={10}
                                    value={formData.reg_info.pan} onChange={(e) => handleChange(e, 'reg_info')}
                                    placeholder="ABCDE1234F"
                                    style={fieldErrors['reg_info.pan'] ? { borderColor: 'var(--danger-color)' } : { textTransform: 'uppercase' }}
                                />
                                {fieldErrors['reg_info.pan'] ? (
                                    <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{fieldErrors['reg_info.pan']}</span>
                                ) : (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Format: 5 letters, 4 digits, 1 letter</span>
                                )}
                            </div>

                            <div>
                                <label>Aadhaar Number</label>
                                <input
                                    type="text" name="aadhaar" maxLength={12}
                                    value={formData.reg_info.aadhaar} onChange={(e) => handleChange(e, 'reg_info')}
                                    placeholder="12-digit number"
                                    style={fieldErrors['reg_info.aadhaar'] ? { borderColor: 'var(--danger-color)' } : {}}
                                />
                                {fieldErrors['reg_info.aadhaar'] ? (
                                    <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{fieldErrors['reg_info.aadhaar']}</span>
                                ) : (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>12-digit Indian National ID</span>
                                )}
                            </div>

                            <div>
                                <label>UAN / EPF Account</label>
                                <input
                                    type="text" name="uan_epf_acct_no"
                                    value={formData.reg_info.uan_epf_acct_no} onChange={(e) => handleChange(e, 'reg_info')}
                                    placeholder="e.g. 100912345678"
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Universal Account Number for Provident Fund</span>
                            </div>

                            <div>
                                <label>ESI Number</label>
                                <input
                                    type="text" name="esi"
                                    value={formData.reg_info.esi} onChange={(e) => handleChange(e, 'reg_info')}
                                    placeholder="e.g. 31001234560001001"
                                />
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Employee State Insurance Code</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= STEP 4: BANK DETAILS & SUMMARY ================= */}
                {activeStep === 4 && (
                    <div className="card" style={{ animation: 'fadeIn 0.2s ease-in-out' }}>
                        <div className="card-header flex justify-between items-center">
                            <div>
                                <h2 style={{ margin: 0 }}>Step 4: Bank Details & Verification Summary</h2>
                                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                                    Disbursement bank account and a quick summary review before finalizing.
                                </p>
                            </div>
                            <span className="badge badge-active">Salary Account</span>
                        </div>

                        <div className="form-group grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.2rem', marginTop: '1rem' }}>
                            <div>
                                <label>Bank Name</label>
                                <input
                                    type="text" name="bank_name"
                                    value={formData.bank_info.bank_name} onChange={(e) => handleChange(e, 'bank_info')}
                                    placeholder="e.g. HDFC Bank, SBI, ICICI"
                                />
                            </div>

                            <div>
                                <label>Branch Name</label>
                                <input
                                    type="text" name="branch_name"
                                    value={formData.bank_info.branch_name} onChange={(e) => handleChange(e, 'bank_info')}
                                    placeholder="e.g. Cyber City Branch"
                                />
                            </div>

                            <div>
                                <label>Account Number</label>
                                <input
                                    type="text" name="bank_acct_no"
                                    value={formData.bank_info.bank_acct_no} onChange={(e) => handleChange(e, 'bank_info')}
                                    placeholder="Account Number"
                                />
                            </div>

                            <div>
                                <label>IFSC Code</label>
                                <input
                                    type="text" name="ifsc_code" maxLength={11}
                                    value={formData.bank_info.ifsc_code} onChange={(e) => handleChange(e, 'bank_info')}
                                    placeholder="e.g. HDFC0001234"
                                    style={fieldErrors['bank_info.ifsc_code'] ? { borderColor: 'var(--danger-color)' } : { textTransform: 'uppercase' }}
                                />
                                {fieldErrors['bank_info.ifsc_code'] ? (
                                    <span style={{ color: 'var(--danger-color)', fontSize: '0.75rem' }}>{fieldErrors['bank_info.ifsc_code']}</span>
                                ) : (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>4 letters, 0, 6 characters</span>
                                )}
                            </div>
                        </div>

                        {/* Summary Snapshot Box */}
                        <div style={{
                            marginTop: '1.5rem',
                            padding: '1rem 1.25rem',
                            borderRadius: 'var(--radius)',
                            backgroundColor: 'var(--surface-hover)',
                            border: '1px solid var(--border-color)'
                        }}>
                            <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                                Summary Review
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', fontSize: '0.825rem' }}>
                                <div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Employee: </span>
                                    <strong>{formData.fname || '-'} {formData.lname || ''}</strong> ({formData.emp_id || 'Auto'})
                                </div>
                                <div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Status: </span>
                                    <span className={formData.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'} style={{ fontSize: '0.75rem', padding: '1px 6px' }}>
                                        {formData.status}
                                    </span>
                                </div>
                                <div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Designation: </span>
                                    <strong>{formData.initial_ctc.ext_title || 'Staff'}</strong> ({formData.initial_ctc.main_level}-{formData.initial_ctc.sub_level})
                                </div>
                                <div>
                                    <span style={{ color: 'var(--text-secondary)' }}>Annual CTC: </span>
                                    <strong>{formData.initial_ctc.ctc_amt ? `₹ ${parseFloat(formData.initial_ctc.ctc_amt).toLocaleString()}` : 'Not Set'}</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ================= STEPPER FOOTER BUTTONS ================= */}
                <div className="flex justify-between items-center" style={{ marginTop: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        {activeStep === 1 ? (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => navigate('/directory')}
                            >
                                Cancel
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handlePrevStep}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            >
                                <FaArrowLeft size={11} />
                                <span>Previous: {STEPS[activeStep - 2].title}</span>
                            </button>
                        )}
                    </div>

                    <div className="flex gap-3">
                        {activeStep < 4 ? (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleNextStep}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                            >
                                <span>Next: {STEPS[activeStep].title}</span>
                                <FaArrowRight size={11} />
                            </button>
                        ) : (
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0.6rem 1.5rem', fontWeight: 600 }}
                            >
                                <FaCheckCircle size={13} />
                                <span>{loading ? 'Saving...' : (isEdit ? 'Update Employee Record' : 'Confirm & Create Employee')}</span>
                            </button>
                        )}
                    </div>
                </div>
            </form>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(6px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default EmployeeForm;
