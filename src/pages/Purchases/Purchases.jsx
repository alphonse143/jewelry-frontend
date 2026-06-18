import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Search, Plus, Filter, Diamond } from 'lucide-react';

const Purchases = () => {
    const [purchases, setPurchases] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    
    // UI State for inline customer creation
    const [isNewCustomer, setIsNewCustomer] = useState(false);

    const [formData, setFormData] = useState({ 
        purchaseId: '', 
        customerId: '', 
        itemName: '', 
        category: 'Gold', 
        weight: '', 
        amount: '',
        purchaseDate: new Date().toISOString().split('T')[0]
    });

    const [customerData, setCustomerData] = useState({
        customerName: '',
        mobileNumber: '',
        address: ''
    });

    // Pagination & Search state
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const pageSize = 12;

    const navigate = useNavigate();

    useEffect(() => {
        fetchPurchases();
    }, [page, searchTerm]);

    useEffect(() => {
        fetchCustomersDropdown();
    }, []);

    const fetchPurchases = async () => {
        try {
            const { data } = await api.get('/purchases', {
                params: { page, pageSize, searchTerm }
            });
            setPurchases(data.items);
            setTotalPages(data.totalPages);
        } catch (err) {
            console.error("Error fetching purchases", err);
        }
    };

    const fetchCustomersDropdown = async () => {
        try {
            const { data } = await api.get('/customers', { params: { page: 1, pageSize: 1000 } });
            setCustomers(data.items || data);
        } catch (err) {
            console.error("Error fetching customers", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        let finalCustomerId = formData.customerId;

        try {
            // Step 1: Create Customer if new
            if (isNewCustomer && !isEdit) {
                const custRes = await api.post('/customers', customerData);
                // Assume the response contains the created customer, or fetch customers again.
                // To be safe, wait, the API returns the customer object or CreatedAtAction.
                // If it returns the object, we can extract the ID.
                // Actually, standard ASP.NET Core returns the created object with the ID.
                finalCustomerId = custRes.data.customerId;
                // update dropdown
                fetchCustomersDropdown();
            }

            const payload = { 
                ...formData,
                customerId: finalCustomerId,
                weight: parseFloat(formData.weight), 
                amount: parseFloat(formData.amount),
                purchaseDate: new Date(formData.purchaseDate).toISOString()
            };
            
            if (isEdit) {
                await api.put(`/purchases/${formData.purchaseId}`, payload);
            } else {
                await api.post('/purchases', payload);
            }
            setShowModal(false);
            fetchPurchases();
        } catch (err) {
            alert("Error saving transaction. Check input requirements.");
        }
    };

    const handleEdit = (purchase) => {
        setFormData({
            ...purchase,
            purchaseDate: new Date(purchase.purchaseDate).toISOString().split('T')[0]
        });
        setIsNewCustomer(false);
        setIsEdit(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this transaction?")) {
            await api.delete(`/purchases/${id}`);
            fetchPurchases();
        }
    };

    const openAddModal = () => {
        setFormData({ 
            purchaseId: '', 
            customerId: customers[0]?.customerId || '', 
            itemName: '', 
            category: 'Gold', 
            weight: '', 
            amount: '',
            purchaseDate: new Date().toISOString().split('T')[0]
        });
        setCustomerData({ customerName: '', mobileNumber: '', address: '' });
        setIsNewCustomer(false);
        setIsEdit(false);
        setShowModal(true);
    };

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-end mb-4 pb-2 gap-3">
                <div>
                    <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Transactions</h2>
                    <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Log and manage jewelry purchases.</p>
                </div>
                <button className="btn btn-primary d-flex align-items-center rounded-pill px-3" onClick={openAddModal}>
                    <Plus size={18} className="me-2" /> New Transaction
                </button>
            </div>

            <div className="card p-0 overflow-hidden">
                <div className="card-header bg-white border-bottom p-3 d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3">
                    <div className="input-group w-100" style={{ maxWidth: '400px' }}>
                        <span className="input-group-text bg-white border-end-0 text-muted ps-3"><Search size={16} /></span>
                        <input 
                            type="text" 
                            className="form-control border-start-0 ps-0 shadow-none" 
                            placeholder="Search item or customer..." 
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                            style={{ fontSize: '0.9rem' }}
                        />
                    </div>
                    <button className="btn btn-light btn-sm d-flex align-items-center text-muted border">
                        <Filter size={14} className="me-2" /> Filter
                    </button>
                </div>
                
                <div className="table-responsive">
                    <table className="table table-hover mb-0 align-middle">
                        <thead>
                            <tr>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Transaction</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Details</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Amount</th>
                                <th className="px-4 py-3 bg-light text-muted border-0 text-end" style={{ fontSize: '0.75rem' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.map(p => (
                                <tr key={p.purchaseId} onClick={() => navigate(`/purchases/${p.purchaseId}`)} style={{ cursor: 'pointer' }}>
                                    <td className="px-4 py-3 border-bottom">
                                        <div className="d-flex align-items-center">
                                            <div className="rounded d-flex align-items-center justify-content-center me-3 shadow-sm" style={{ width: '36px', height: '36px', backgroundColor: 'rgba(212, 175, 55, 0.1)', color: '#D4AF37' }}>
                                                <Diamond size={16} />
                                            </div>
                                            <div>
                                                <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{p.itemName}</div>
                                                <div className="text-muted" style={{ fontSize: '0.8rem' }}>{p.customerName}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 border-bottom">
                                        <span className="badge border fw-normal text-dark me-2" style={{ backgroundColor: '#f9fafb' }}>{p.category}</span>
                                        <span className="text-muted" style={{ fontSize: '0.85rem' }}>{p.weight}g</span>
                                    </td>
                                    <td className="px-4 py-3 border-bottom">
                                        <div className="fw-bold text-success" style={{ fontSize: '0.95rem' }}>${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(p.purchaseDate).toLocaleDateString()}</div>
                                    </td>
                                    <td className="px-4 py-3 border-bottom text-end">
                                        <button className="btn btn-sm btn-light me-2 fw-semibold" style={{ fontSize: '0.8rem' }} onClick={(e) => { e.stopPropagation(); navigate(`/purchases/${p.purchaseId}`); }}>View Details</button>
                                    </td>
                                </tr>
                            ))}
                            {purchases.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center py-5 text-muted">No transactions found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="card-footer bg-white border-top p-3 d-flex justify-content-between align-items-center">
                    <button className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
                    <span className="text-muted small">Page {page} of {totalPages === 0 ? 1 : totalPages}</span>
                    <button className="btn btn-sm btn-outline-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50" style={{ zIndex: 1040 }}></div>
                    <div className="modal show d-block" style={{ zIndex: 1050 }}>
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                                <div className="modal-header border-bottom-0 bg-light p-4 pb-3">
                                    <h5 className="modal-title fw-bold">{isEdit ? 'Edit Transaction' : 'New Transaction'}</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                                </div>
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-body p-4 pt-3">
                                        {!isEdit && (
                                            <div className="mb-4 bg-white p-3 border rounded-3 shadow-sm">
                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                    <h6 className="mb-0 fw-bold fs-6">Customer Details</h6>
                                                    <div className="form-check form-switch">
                                                        <input className="form-check-input" type="checkbox" id="newCustToggle" checked={isNewCustomer} onChange={() => setIsNewCustomer(!isNewCustomer)} />
                                                        <label className="form-check-label small text-muted ms-1" htmlFor="newCustToggle">Walk-in (New)</label>
                                                    </div>
                                                </div>

                                                {isNewCustomer ? (
                                                    <div className="row g-2">
                                                        <div className="col-md-6 form-floating">
                                                            <input type="text" className="form-control" id="ncName" placeholder="Name" value={customerData.customerName} onChange={e => setCustomerData({...customerData, customerName: e.target.value})} required />
                                                            <label htmlFor="ncName">Full Name</label>
                                                        </div>
                                                        <div className="col-md-6 form-floating">
                                                            <input type="text" className="form-control" id="ncMobile" placeholder="Mobile" value={customerData.mobileNumber} onChange={e => setCustomerData({...customerData, mobileNumber: e.target.value})} required />
                                                            <label htmlFor="ncMobile">Mobile</label>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="form-floating">
                                                        <select className="form-select" id="existCust" value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})} required>
                                                            <option value="" disabled>Select a returning customer...</option>
                                                            {customers.map(c => <option key={c.customerId} value={c.customerId}>{c.customerName} ({c.mobileNumber})</option>)}
                                                        </select>
                                                        <label htmlFor="existCust">Returning Customer</label>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <h6 className="mb-3 fw-bold fs-6 text-muted border-bottom pb-2">Item Specifications</h6>
                                        <div className="form-floating mb-3">
                                            <input type="text" className="form-control" id="itemName" placeholder="Item" value={formData.itemName} onChange={e => setFormData({...formData, itemName: e.target.value})} required />
                                            <label htmlFor="itemName">Item Name</label>
                                        </div>
                                        
                                        <div className="row g-3 mb-3">
                                            <div className="col-6 form-floating">
                                                <select className="form-select" id="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                                    <option value="Gold">Gold</option>
                                                    <option value="Silver">Silver</option>
                                                    <option value="Diamond">Diamond</option>
                                                </select>
                                                <label htmlFor="category">Category</label>
                                            </div>
                                            <div className="col-6 form-floating">
                                                <input type="number" step="0.01" className="form-control" id="weight" placeholder="Weight" value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} required />
                                                <label htmlFor="weight">Weight (g)</label>
                                            </div>
                                        </div>

                                        <div className="row g-3">
                                            <div className="col-6 form-floating">
                                                <input type="date" className="form-control" id="pDate" value={formData.purchaseDate} onChange={e => setFormData({...formData, purchaseDate: e.target.value})} required />
                                                <label htmlFor="pDate">Transaction Date</label>
                                            </div>
                                            <div className="col-6 form-floating">
                                                <input type="number" step="0.01" className="form-control fw-bold text-success" id="amount" placeholder="Amount" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                                                <label htmlFor="amount">Total Amount ($)</label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="modal-footer border-top-0 bg-light p-3">
                                        <button type="button" className="btn btn-link text-muted text-decoration-none" onClick={() => setShowModal(false)}>Cancel</button>
                                        <button type="submit" className="btn btn-primary px-4 rounded-pill">Save Transaction</button>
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

export default Purchases;
