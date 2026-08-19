import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { FaSearch, FaEye, FaEdit, FaTrash } from 'react-icons/fa';

const Directory = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchEmployees();
    }, [search, statusFilter]);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (statusFilter) params.status = statusFilter;

            const response = await api.get('employees/', { params });
            // Handle pagination response or flat list based on DRF setup
            setEmployees(response.data.results || response.data);
        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this employee?")) {
            try {
                await api.delete(`employees/${id}/`);
                fetchEmployees();
            } catch (error) {
                alert("Failed to delete employee");
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1 style={{ margin: 0 }}>Employee Directory</h1>
                <div className="flex gap-2">
                    <div className="flex items-center" style={{ position: 'relative' }}>
                        <FaSearch style={{ position: 'absolute', left: '10px', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Search ID, Name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{ paddingLeft: '35px', width: '250px' }}
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{ width: '150px' }}
                    >
                        <option value="">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
            ) : (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Emp ID</th>
                                <th>Name</th>
                                <th>Start Date</th>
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
                                    <td>{emp.fname} {emp.lname}</td>
                                    <td>{emp.start_date}</td>
                                    <td>
                                        <span className={`badge ${emp.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}`}>
                                            {emp.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex gap-2">
                                            <Link to={`/employee/${emp.emp_id}`} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                                                <FaEye />
                                            </Link>
                                            <Link to={`/edit/${emp.emp_id}`} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}>
                                                <FaEdit />
                                            </Link>
                                            <button onClick={() => handleDelete(emp.emp_id)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', color: 'var(--danger-color)' }}>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {employees.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No employees found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Directory;
