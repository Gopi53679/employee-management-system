import React from 'react';
import { Link } from 'react-router-dom';
import { FaUserPlus, FaUsers } from 'react-icons/fa';

const Navbar = () => {
    return (
        <nav style={{ background: 'white', borderBottom: '1px solid var(--border-color)', padding: '1rem 2rem' }}>
            <div className="container flex justify-between items-center" style={{ padding: 0 }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-color)' }}>
                    EMS Team4
                </Link>
                <div className="flex gap-4">
                    <Link to="/" className="btn btn-secondary">
                        <FaUsers /> Directory
                    </Link>
                    <Link to="/create" className="btn btn-primary">
                        <FaUserPlus /> Add Employee
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
