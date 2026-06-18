import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Search, Plus } from 'lucide-react';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    
    // UI States
    const [showModal, setShowModal] = useState(false);
    
    // Form & Data
    const [formData, setFormData] = useState({ customerId: '', customerName: '', mobileNumber: '', address: '' });

    // Pagination & Search
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const pageSize = 12;

    const navigate = useNavigate();

    useEffect(() => {
        fetchCustomers();
    }, [page, searchTerm]);

    const fetchCustomers = async () => {
        try {
            const { data } = await api.get('/customers', {
                params: { page, pageSize, searchTerm }
            });
            setCustomers(data.items);
            setTotalPages(data.totalPages);
        } catch (err) {
            console.error("Error fetching customers", err);
        }
    };

    const navigateToProfile = (customerId) => {
        navigate(`/customers/${customerId}`);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/customers', formData);
            setShowModal(false);
            fetchCustomers();
        } catch (err) {
            alert("Error saving customer. Please check input requirements.");
        }
    };

    const openAddModal = () => {
        setFormData({ customerId: '', customerName: '', mobileNumber: '', address: '' });
        setShowModal(true);
    };

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-end mb-4 pb-2 gap-3">
                <div>
                    <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Customers</h2>
                    <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Manage your client relationships and histories.</p>
                </div>
                <button className="btn btn-primary d-flex align-items-center rounded-pill px-3" onClick={openAddModal}>
                    <Plus size={18} className="me-2" /> New Customer
                </button>
            </div>

            <div className="card p-0 overflow-hidden">
                <div className="card-header bg-white border-bottom p-3 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
                    <div className="input-group w-100" style={{ maxWidth: '400px' }}>
                        <span className="input-group-text bg-white border-end-0 text-muted ps-3"><Search size={16} /></span>
                        <input 
                            type="text" 
                            className="form-control border-start-0 ps-0 shadow-none" 
                            placeholder="Search by name or mobile..." 
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                            style={{ fontSize: '0.9rem' }}
                        />
                    </div>
                </div>
                
                <div className="table-responsive">
                    <table className="table table-hover mb-0 align-middle">
                        <thead>
                            <tr>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Name</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Contact</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Address</th>
                                <th className="px-4 py-3 bg-light text-muted border-0 text-end" style={{ fontSize: '0.75rem' }}>Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(c => (
                                <tr key={c.customerId} onClick={() => navigateToProfile(c.customerId)} style={{ cursor: 'pointer' }}>
                                    <td className="px-4 py-3 border-bottom">
                                        <div className="d-flex align-items-center">
                                            <div className="rounded-circle d-flex align-items-center justify-content-center me-3 text-dark fw-bold" style={{ width: '32px', height: '32px', backgroundColor: '#f3f4f6', fontSize: '0.8rem' }}>
                                                {c.customerName.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="fw-semibold text-dark">{c.customerName}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 border-bottom text-muted" style={{ fontSize: '0.9rem' }}>{c.mobileNumber}</td>
                                    <td className="px-4 py-3 border-bottom text-muted" style={{ fontSize: '0.9rem' }}>
                                        <span className="d-inline-block text-truncate" style={{ maxWidth: '200px' }}>{c.address || '—'}</span>
                                    </td>
                                    <td className="px-4 py-3 border-bottom text-end text-muted" style={{ fontSize: '0.9rem' }}>
                                        {new Date(c.createdDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                </tr>
                            ))}
                            {customers.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">No customers found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="card-footer bg-white border-top p-3 d-flex justify-content-between align-items-center">
                    <button className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span className="text-muted small">Page {page} of {totalPages === 0 ? 1 : totalPages}</span>
                    <button className="btn btn-sm btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            </div>

            {/* Add Modal */}
            {showModal && (
                <>
                    <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" style={{ zIndex: 1040 }}></div>
                    <div className="modal show d-block" style={{ zIndex: 1050 }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                                <div className="modal-header border-bottom-0 bg-light p-4 pb-3">
                                    <h5 className="modal-title fw-bold">Add New Customer</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body p-4 pt-3">
                                        <div className="form-floating mb-3">
                                            <input type="text" className="form-control" id="custName" placeholder="Name" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} required maxLength="100" />
                                            <label htmlFor="custName">Full Name <span className="text-danger">*</span></label>
                                        </div>
                                        <div className="form-floating mb-3">
                                            <input type="text" className="form-control" id="custMobile" placeholder="Mobile" value={formData.mobileNumber} onChange={e => setFormData({...formData, mobileNumber: e.target.value})} required maxLength="20" />
                                            <label htmlFor="custMobile">Mobile Number <span className="text-danger">*</span></label>
                                        </div>
                                        <div className="form-floating">
                                            <input type="text" className="form-control" id="custAddress" placeholder="Address" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} maxLength="250" />
                                            <label htmlFor="custAddress">Address</label>
                                        </div>
                                    </div>
                                    <div className="modal-footer border-top-0 bg-light p-3">
                                        <button type="button" className="btn btn-link text-muted text-decoration-none" onClick={() => setShowModal(false)}>Cancel</button>
                                        <button type="submit" className="btn btn-primary px-4 rounded-pill">Save Customer</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Customers;
