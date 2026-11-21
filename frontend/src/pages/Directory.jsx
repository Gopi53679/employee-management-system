import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { 
    FaSearch, 
    FaEye, 
    FaEdit, 
    FaTrash, 
    FaChevronLeft, 
    FaChevronRight, 
    FaUserPlus, 
    FaUserSlash,
    FaFileDownload,
    FaHistory,
    FaUndo,
    FaTimes
} from 'react-icons/fa';

const Directory = () => {
    const { showToast } = useToast();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [levelFilter, setLevelFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const pageSize = 10;

    // Delete History Modal State
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [deletedEmployees, setDeletedEmployees] = useState([]);
    const [deletedCount, setDeletedCount] = useState(0);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [restoringId, setRestoringId] = useState(null);

    const fetchDeletedCount = useCallback(async () => {
        try {
            const res = await api.get('employees/deleted-history/');
            if (Array.isArray(res.data)) {
                setDeletedCount(res.data.length);
                setDeletedEmployees(res.data);
            }
        } catch (err) {
            console.error('Failed to fetch deleted count:', err);
        }
    }, []);

    const fetchEmployees = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page };
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;
            if (levelFilter) params.level = levelFilter;

            const response = await api.get('employees/', { params });
            if (response.data && response.data.results) {
                setEmployees(response.data.results);
                setTotalCount(response.data.count || 0);
            } else {
                setEmployees(Array.isArray(response.data) ? response.data : []);
                setTotalCount(Array.isArray(response.data) ? response.data.length : 0);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            setEmployees([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    }, [page, search, statusFilter, levelFilter]);

    useEffect(() => {
        setPage(1); // reset to page 1 on filter or search change
    }, [search, statusFilter, levelFilter]);

    useEffect(() => {
        fetchEmployees();
        fetchDeletedCount();
    }, [fetchEmployees, fetchDeletedCount]);

    const handleDelete = async (id) => {
        if (window.confirm(`Move employee ${id} to Archive History? You can restore them anytime.`)) {
            try {
                await api.delete(`employees/${id}/`);
                showToast(`Employee ${id} moved to Archive History.`, 'success');
                fetchEmployees();
                fetchDeletedCount();
            } catch {
                showToast("Failed to archive employee", 'error');
            }
        }
    };

    const handleClearInactive = async () => {
        if (window.confirm("Archive ALL inactive employees? You can restore them anytime from the Archive History.")) {
            try {
                const res = await api.post('employees/clear-inactive/');
                showToast(res.data.message || 'Inactive employees moved to Archive History.', 'success');
                fetchEmployees();
                fetchDeletedCount();
            } catch (err) {
                console.error(err);
                showToast('Failed to archive inactive employees.', 'error');
            }
        }
    };

    const handleExportCSV = async () => {
        try {
            setExporting(true);
            const response = await api.get('employees/export-csv/', { responseType: 'blob' });
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'employees_directory.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            showToast('Employee directory exported as CSV!', 'success');
        } catch (err) {
            console.error('Failed to export CSV:', err);
            showToast('Failed to export CSV file.', 'error');
        } finally {
            setExporting(false);
        }
    };

    const fetchDeletedHistory = async () => {
        setLoadingHistory(true);
        try {
            const res = await api.get('employees/deleted-history/');
            setDeletedEmployees(res.data);
            setDeletedCount(res.data.length);
        } catch (err) {
            console.error('Failed to fetch deleted history:', err);
            showToast('Failed to load deletion history.', 'error');
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleRestore = async (empId) => {
        try {
            setRestoringId(empId);
            const res = await api.post(`employees/${empId}/restore/`);
            showToast(res.data.message || `Employee ${empId} restored successfully!`, 'success');
            setDeletedEmployees(prev => prev.filter(e => e.emp_id !== empId));
            setDeletedCount(prev => Math.max(0, prev - 1));
            fetchEmployees();
        } catch (err) {
            console.error('Failed to restore employee:', err);
            showToast('Failed to restore employee.', 'error');
        } finally {
            setRestoringId(null);
        }
    };

    const handlePermanentDelete = async (empId) => {
        if (window.confirm(`Permanently remove ${empId} from database? This cannot be undone.`)) {
            try {
                const res = await api.delete(`employees/${empId}/permanent-delete/`);
                showToast(res.data.message || `Employee ${empId} permanently erased.`, 'info');
                setDeletedEmployees(prev => prev.filter(e => e.emp_id !== empId));
                setDeletedCount(prev => Math.max(0, prev - 1));
            } catch (err) {
                console.error('Permanent delete failed:', err);
                showToast('Failed to permanently delete employee.', 'error');
            }
        }
    };

    const getLevelBadgeStyle = (level) => {
        const lvl = (level || '').split('-')[0];
        switch (lvl) {
            case 'L1': return { background: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe' };
            case 'L2': return { background: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe' };
            case 'L3': return { background: '#fef3c7', color: '#b45309', border: '1px solid #fde68a' };
            case 'L4': return { background: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff' };
            case 'L5': return { background: '#d1fae5', color: '#047857', border: '1px solid #a7f3d0' };
            default: return { background: 'var(--surface-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' };
        }
    };

    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

    return (
        <div>
            <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Employee Directory</h1>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        Showing {employees.length} of {totalCount} {totalCount === 1 ? 'employee' : 'employees'}
                    </span>
                </div>
                <div className="flex gap-2 items-center" style={{ flexWrap: 'wrap' }}>
                    <div className="flex items-center" style={{ position: 'relative' }}>
                        <FaSearch style={{ position: 'absolute', left: '10px', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Search ID, Name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: '35px', width: '180px' }}
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ width: '120px' }}
                    >
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                    <select
                        value={levelFilter}
                        onChange={(e) => setLevelFilter(e.target.value)}
                        style={{ width: '135px' }}
                    >
                        <option value="">All Career Bands</option>
                        <option value="L1">Band L1</option>
                        <option value="L2">Band L2</option>
                        <option value="L3">Band L3</option>
                        <option value="L4">Band L4</option>
                        <option value="L5">Band L5</option>
                    </select>

                    <button
                        onClick={handleExportCSV}
                        disabled={exporting}
                        className="btn btn-secondary"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        title="Export current directory as CSV spreadsheet"
                    >
                        <FaFileDownload /> <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
                    </button>

                    <Link to="/create" className="btn btn-primary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <FaUserPlus /> <span>Add Employee</span>
                    </Link>

                    <button
                        onClick={() => {
                            setShowHistoryModal(true);
                            fetchDeletedHistory();
                        }}
                        className="btn btn-secondary"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        title="View archive history and restore employees"
                    >
                        <FaHistory /> 
                        <span>Archive Records</span>
                        {deletedCount > 0 && (
                            <span style={{
                                backgroundColor: 'var(--danger-color)',
                                color: '#ffffff',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '1px 7px',
                                borderRadius: '9999px',
                                lineHeight: '1.2'
                            }}>
                                {deletedCount}
                            </span>
                        )}
                    </button>

                    <button
                        onClick={handleClearInactive}
                        className="btn btn-outline-danger"
                        style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        title="Move all inactive employees to archive history"
                    >
                        <FaUserSlash /> <span>Archive Inactive</span>
                    </button>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>Loading employees...</div>
            ) : (
                <>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Emp ID</th>
                                    <th>Employee Name</th>
                                    <th>Role / Designation</th>
                                    <th>Career Band</th>
                                    <th>Joining Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {employees.map(emp => (
                                    <tr key={emp.emp_id}>
                                        <td>
                                            <Link to={`/employee/${emp.emp_id}`} style={{ fontWeight: 600, color: 'var(--primary-color)' }}>
                                                {emp.emp_id}
                                            </Link>
                                        </td>
                                        <td style={{ fontWeight: 500 }}>
                                            {emp.fname} {emp.lname}
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                                                {emp.designation || '-'}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="badge" style={getLevelBadgeStyle(emp.level)}>
                                                {emp.level || '-'}
                                            </span>
                                        </td>
                                        <td>{emp.start_date}</td>
                                        <td>
                                            <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>
                                                {emp.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex gap-2">
                                                <Link to={`/employee/${emp.emp_id}`} className="btn btn-secondary" title="View Profile" style={{ padding: '0.35rem 0.6rem' }}>
                                                    <FaEye />
                                                </Link>
                                                <Link to={`/edit/${emp.emp_id}`} className="btn btn-secondary" title="Edit Employee" style={{ padding: '0.35rem 0.6rem' }}>
                                                    <FaEdit />
                                                </Link>
                                                <button onClick={() => handleDelete(emp.emp_id)} className="btn btn-secondary" title="Delete Employee" style={{ padding: '0.35rem 0.6rem', color: 'var(--danger-color)' }}>
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {employees.length === 0 && (
                                    <tr>
                                        <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                            No employees found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex justify-between items-center" style={{ marginTop: '1.5rem', padding: '0.5rem 0', flexWrap: 'wrap', gap: '1rem' }}>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                Page {page} of {totalPages} (10 per page)
                            </span>
                            <div className="flex gap-1 items-center" style={{ flexWrap: 'wrap' }}>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                    style={{ padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: page <= 1 ? 0.5 : 1 }}
                                >
                                    <FaChevronLeft size={11} /> Prev
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                                    .map((p, idx, arr) => (
                                        <React.Fragment key={p}>
                                            {idx > 0 && arr[idx - 1] !== p - 1 && (
                                                <span style={{ padding: '0 4px', color: 'var(--text-muted)' }}>...</span>
                                            )}
                                            <button
                                                onClick={() => setPage(p)}
                                                className={`btn ${page === p ? 'btn-primary' : 'btn-secondary'}`}
                                                style={{ padding: '0.35rem 0.65rem', minWidth: '34px', fontSize: '0.85rem' }}
                                            >
                                                {p}
                                            </button>
                                        </React.Fragment>
                                    ))}
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages}
                                    style={{ padding: '0.35rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem', opacity: page >= totalPages ? 0.5 : 1 }}
                                >
                                    Next <FaChevronRight size={11} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Delete History & Restore Modal */}
            {showHistoryModal && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.55)',
                    backdropFilter: 'blur(3px)',
                    zIndex: 10000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1.5rem'
                }}>
                    <div className="card" style={{
                        maxWidth: '850px',
                        width: '100%',
                        maxHeight: '85vh',
                        display: 'flex',
                        flexDirection: 'column',
                        margin: 0,
                        boxShadow: 'var(--shadow-lg)'
                    }}>
                        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                                    <FaHistory style={{ color: 'var(--primary-color)' }} />
                                    <span>Archived Employee Records (Archive & Restore)</span>
                                </h2>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                                    Staff members who have been archived are safely preserved here. Click "Restore" to reinstate any employee back to the active directory.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowHistoryModal(false)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    padding: '6px',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                                title="Close"
                            >
                                <FaTimes size={18} />
                            </button>
                        </div>

                        <div style={{ padding: '1rem 1.5rem', overflowY: 'auto', flex: 1 }}>
                            {loadingHistory ? (
                                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                    Loading deletion history...
                                </div>
                            ) : deletedEmployees.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
                                    No deleted employees in history. Employees you delete will be archived here.
                                </div>
                            ) : (
                                <div className="table-container">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Emp ID</th>
                                                <th>Employee Name</th>
                                                <th>Role / Level</th>
                                                <th>Deleted At</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {deletedEmployees.map(emp => (
                                                <tr key={emp.emp_id}>
                                                    <td style={{ fontWeight: 600 }}>{emp.emp_id}</td>
                                                    <td>{emp.fname} {emp.lname}</td>
                                                    <td>
                                                        <span style={{ fontSize: '0.85rem' }}>{emp.designation}</span>
                                                        {emp.level && emp.level !== '-' && (
                                                            <span className="badge" style={{ ...getLevelBadgeStyle(emp.level), marginLeft: '6px', fontSize: '0.75rem' }}>
                                                                {emp.level}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                                                        {emp.deleted_at}
                                                    </td>
                                                    <td>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleRestore(emp.emp_id)}
                                                                disabled={restoringId === emp.emp_id}
                                                                className="btn btn-primary"
                                                                style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                                                                title="Restore this employee back to active directory"
                                                            >
                                                                <FaUndo size={11} />
                                                                <span>{restoringId === emp.emp_id ? 'Restoring...' : 'Restore'}</span>
                                                            </button>
                                                            <button
                                                                onClick={() => handlePermanentDelete(emp.emp_id)}
                                                                className="btn btn-secondary"
                                                                style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', color: 'var(--danger-color)' }}
                                                                title="Permanently erase from database"
                                                            >
                                                                <FaTrash size={11} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div style={{ padding: '0.75rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setShowHistoryModal(false)}
                                className="btn btn-secondary"
                                style={{ padding: '0.45rem 1rem' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Directory;
