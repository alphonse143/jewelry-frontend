import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Printer, Download, Trash2, Edit, User, Phone, Calendar, Diamond, DollarSign, Activity } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const PurchaseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [purchase, setPurchase] = useState(null);
    const [customer, setCustomer] = useState(null);
    const [customerHistory, setCustomerHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Fetch the specific purchase
                const purchRes = await api.get(`/purchases/${id}`);
                const pData = purchRes.data;
                setPurchase(pData);

                // 2. Fetch the customer and their history
                if (pData.customerId) {
                    const [custRes, histRes] = await Promise.all([
                        api.get(`/customers/${pData.customerId}`),
                        api.get(`/purchases/customer/${pData.customerId}`)
                    ]);
                    setCustomer(custRes.data);
                    
                    // Sort history newest first
                    const sorted = histRes.data.sort((a,b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
                    setCustomerHistory(sorted);
                }
            } catch (err) {
                console.error("Failed to load invoice details", err);
                if(err.response?.status === 404) navigate('/purchases');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, navigate]);

    const handleDelete = async () => {
        if (window.confirm("Delete this transaction permanently?")) {
            await api.delete(`/purchases/${id}`);
            navigate('/purchases');
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text("INVOICE / RECEIPT", 14, 20);
        
        doc.setFontSize(10);
        doc.text(`Invoice ID: #${purchase.purchaseId}`, 14, 30);
        doc.text(`Date: ${new Date(purchase.purchaseDate).toLocaleDateString()}`, 14, 35);
        
        doc.setFontSize(12);
        doc.text("Bill To:", 14, 50);
        doc.setFontSize(10);
        doc.text(`Name: ${purchase.customerName}`, 14, 56);
        doc.text(`Contact: ${customer?.mobileNumber || 'N/A'}`, 14, 61);

        doc.autoTable({
            startY: 70,
            head: [["Item Name", "Category", "Weight (g)", "Amount ($)"]],
            body: [
                [purchase.itemName, purchase.category, purchase.weight, purchase.amount.toFixed(2)]
            ],
            theme: 'grid',
            headStyles: { fillColor: [17, 24, 39] }
        });

        const finalY = doc.lastAutoTable.finalY || 70;
        doc.setFontSize(12);
        doc.text(`Total Paid: $${purchase.amount.toFixed(2)}`, 14, finalY + 10);

        doc.save(`Invoice_${purchase.purchaseId}.pdf`);
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-muted" role="status"></div></div>;
    if (!purchase) return <div className="text-center mt-5 text-muted">Transaction not found.</div>;

    const lifetimeValue = customerHistory.reduce((sum, p) => sum + p.amount, 0);
    const purchaseCount = customerHistory.length;

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            {/* Header */}
            <div className="mb-4 pb-2 d-print-none">
                <button className="btn btn-link text-muted text-decoration-none p-0 mb-3 d-flex align-items-center" onClick={() => navigate('/purchases')}>
                    <ArrowLeft size={16} className="me-1" /> Back to Transactions
                </button>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div>
                        <div className="d-flex align-items-center gap-3 mb-1">
                            <h2 className="fw-bold mb-0" style={{ letterSpacing: '-0.5px' }}>Transaction #{purchase.purchaseId}</h2>
                            <span className="badge bg-success bg-opacity-10 text-success border border-success fw-normal px-2 py-1">Completed</span>
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.9rem' }}>
                            Logged on {new Date(purchase.purchaseDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button className="btn btn-outline-dark px-3 rounded-pill d-flex align-items-center" onClick={handlePrint}><Printer size={16} className="me-2" /> Print</button>
                        <button className="btn btn-dark px-3 rounded-pill d-flex align-items-center" onClick={exportToPDF}><Download size={16} className="me-2" /> Export PDF</button>
                        <button className="btn btn-light text-danger border px-3 rounded-pill d-flex align-items-center ms-2" onClick={handleDelete}><Trash2 size={16} className="me-2" /> Delete</button>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Main Invoice Section */}
                <div className="col-lg-8">
                    {/* Summary Cards */}
                    <div className="row g-3 mb-4">
                        <div className="col-sm-4">
                            <div className="card border-0 shadow-sm p-4 h-100 rounded-4" style={{ backgroundColor: '#111827', color: '#fff' }}>
                                <div className="text-white-50 mb-1 small text-uppercase fw-semibold" style={{ letterSpacing: '0.5px' }}>Total Amount</div>
                                <h3 className="fw-bold mb-0" style={{ color: '#D4AF37' }}>${purchase.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                            </div>
                        </div>
                        <div className="col-sm-4">
                            <div className="card border-0 shadow-sm p-4 h-100 rounded-4 bg-white">
                                <div className="text-muted mb-1 small text-uppercase fw-semibold" style={{ letterSpacing: '0.5px' }}>Weight</div>
                                <h3 className="fw-bold mb-0 text-dark">{purchase.weight} <span className="fs-6 text-muted fw-normal">grams</span></h3>
                            </div>
                        </div>
                        <div className="col-sm-4">
                            <div className="card border-0 shadow-sm p-4 h-100 rounded-4 bg-white">
                                <div className="text-muted mb-1 small text-uppercase fw-semibold" style={{ letterSpacing: '0.5px' }}>Category</div>
                                <h3 className="fw-bold mb-0 text-dark">{purchase.category}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Invoice Details */}
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4 print-section">
                        <div className="card-header bg-white border-bottom p-4">
                            <h5 className="fw-bold mb-0">Item Specifications</h5>
                        </div>
                        <div className="card-body p-0">
                            <table className="table table-borderless mb-0">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="px-4 py-3 text-muted small fw-semibold border-bottom">Description</th>
                                        <th className="px-4 py-3 text-muted small fw-semibold border-bottom">Category</th>
                                        <th className="px-4 py-3 text-muted small fw-semibold border-bottom text-end">Weight</th>
                                        <th className="px-4 py-3 text-muted small fw-semibold border-bottom text-end">Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="px-4 py-4 border-bottom">
                                            <div className="d-flex align-items-center">
                                                <div className="rounded d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px', backgroundColor: 'rgba(212, 175, 55, 0.1)', color: '#D4AF37' }}>
                                                    <Diamond size={20} />
                                                </div>
                                                <div>
                                                    <div className="fw-bold text-dark fs-6">{purchase.itemName}</div>
                                                    <div className="text-muted small">Standard inventory item</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 border-bottom align-middle">
                                            <span className="badge border text-dark fw-normal" style={{ backgroundColor: '#f9fafb' }}>{purchase.category}</span>
                                        </td>
                                        <td className="px-4 py-4 border-bottom align-middle text-end text-dark">{purchase.weight}g</td>
                                        <td className="px-4 py-4 border-bottom align-middle text-end fw-bold text-dark">${purchase.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div className="card-footer bg-white border-top-0 p-4 d-flex justify-content-end">
                            <div style={{ width: '250px' }}>
                                <div className="d-flex justify-content-between mb-2 text-muted">
                                    <span>Subtotal</span>
                                    <span>${purchase.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                                <div className="d-flex justify-content-between mb-3 text-muted">
                                    <span>Tax (0%)</span>
                                    <span>$0.00</span>
                                </div>
                                <div className="d-flex justify-content-between pt-3 border-top">
                                    <span className="fw-bold text-dark fs-5">Total</span>
                                    <span className="fw-bold text-dark fs-5">${purchase.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Context */}
                <div className="col-lg-4 d-print-none">
                    {/* Customer Info Card */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
                        <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                            <h6 className="fw-bold mb-0">Customer Context</h6>
                            <button className="btn btn-link text-primary p-0 text-decoration-none small" onClick={() => navigate(`/customers/${customer?.customerId}`)}>View Profile</button>
                        </div>
                        
                        <div className="d-flex align-items-center mb-4">
                            <div className="rounded-circle d-flex align-items-center justify-content-center me-3 text-white fw-bold" style={{ width: '48px', height: '48px', backgroundColor: '#111827', fontSize: '1.2rem' }}>
                                {purchase.customerName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div className="fw-bold text-dark fs-6">{purchase.customerName}</div>
                                <div className="text-muted small d-flex align-items-center mt-1"><Phone size={12} className="me-1" /> {customer?.mobileNumber || 'Unknown'}</div>
                            </div>
                        </div>

                        <div className="row g-3">
                            <div className="col-6">
                                <div className="p-3 rounded-3" style={{ backgroundColor: '#f9fafb' }}>
                                    <div className="text-muted small mb-1">Lifetime Value</div>
                                    <div className="fw-bold text-dark">${lifetimeValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="p-3 rounded-3" style={{ backgroundColor: '#f9fafb' }}>
                                    <div className="text-muted small mb-1">Total Purchases</div>
                                    <div className="fw-bold text-dark">{purchaseCount} items</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Previous Purchases */}
                    <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                        <h6 className="fw-bold mb-4">Purchase History</h6>
                        
                        {customerHistory.length <= 1 ? (
                            <div className="text-muted small text-center py-4 bg-light rounded-3">This is their first purchase!</div>
                        ) : (
                            <div className="position-relative ms-2">
                                <div className="position-absolute h-100 border-start border-2 ms-2" style={{ borderColor: '#e5e7eb', zIndex: 0 }}></div>
                                
                                {customerHistory.map(p => (
                                    <div key={p.purchaseId} className="d-flex align-items-start mb-4 position-relative z-1" style={{ cursor: 'pointer' }} onClick={() => navigate(`/purchases/${p.purchaseId}`)}>
                                        <div className={`rounded-circle mt-1 me-3 flex-shrink-0 d-flex align-items-center justify-content-center ${p.purchaseId === parseInt(id) ? 'shadow' : ''}`} style={{ width: '18px', height: '18px', backgroundColor: p.purchaseId === parseInt(id) ? '#111827' : '#D4AF37', color: '#fff', outline: p.purchaseId === parseInt(id) ? '2px solid #fff' : 'none' }}>
                                            <Diamond size={10} />
                                        </div>
                                        <div className={p.purchaseId === parseInt(id) ? 'opacity-100' : 'opacity-75'}>
                                            <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{p.itemName}</div>
                                            <div className="text-success fw-bold" style={{ fontSize: '0.85rem' }}>${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(p.purchaseDate).toLocaleDateString()}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style jsx="true">{`
                @media print {
                    .d-print-none { display: none !important; }
                    .print-section { box-shadow: none !important; border: 1px solid #dee2e6 !important; }
                    body { background-color: #fff !important; }
                }
            `}</style>
        </div>
    );
};

export default PurchaseDetails;
