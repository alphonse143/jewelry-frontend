import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, User, Phone, MapPin, Calendar, Edit, Trash2, Plus, Download, Diamond, DollarSign, Activity } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const COLORS = ['#D4AF37', '#e5e7eb', '#111827'];

const CustomerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [customer, setCustomer] = useState(null);
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filters for table
    const [searchTerm, setSearchTerm] = useState('');
    
    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const [custRes, purchRes] = await Promise.all([
                    api.get(`/customers/${id}`),
                    api.get(`/purchases/customer/${id}`)
                ]);
                setCustomer(custRes.data);
                
                // Sort purchases newest first
                const sortedPurchases = purchRes.data.sort((a,b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
                setPurchases(sortedPurchases);
            } catch (err) {
                console.error("Failed to load customer details", err);
                // navigate back if not found
                if(err.response?.status === 404) navigate('/customers');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id, navigate]);

    const handleDelete = async () => {
        if (window.confirm("Are you sure you want to delete this customer and all their records?")) {
            await api.delete(`/customers/${id}`);
            navigate('/customers');
        }
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(`Customer Statement: ${customer.customerName}`, 14, 15);
        doc.setFontSize(10);
        doc.text(`Mobile: ${customer.mobileNumber} | Member Since: ${new Date(customer.createdDate).toLocaleDateString()}`, 14, 22);
        
        const tableColumn = ["Date", "Item", "Category", "Weight (g)", "Amount ($)"];
        const tableRows = purchases.map(p => [
            new Date(p.purchaseDate).toLocaleDateString(),
            p.itemName,
            p.category,
            p.weight,
            p.amount.toFixed(2)
        ]);
        
        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 28,
            theme: 'grid',
            headStyles: { fillColor: [17, 24, 39] }
        });
        doc.save(`${customer.customerName.replace(/\s+/g, '_')}_Statement.pdf`);
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(purchases.map(p => ({
            Date: new Date(p.purchaseDate).toLocaleDateString(),
            Item: p.itemName,
            Category: p.category,
            Weight: p.weight,
            Amount: p.amount
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Statement");
        XLSX.writeFile(wb, `${customer.customerName.replace(/\s+/g, '_')}_Statement.xlsx`);
    };

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-muted" role="status"></div></div>;
    if (!customer) return <div className="text-center mt-5 text-muted">Customer not found.</div>;

    // Derived Metrics
    const totalSpent = purchases.reduce((acc, curr) => acc + curr.amount, 0);
    const totalWeight = purchases.reduce((acc, curr) => acc + curr.weight, 0);
    const totalGoldWeight = purchases.filter(p => p.category === 'Gold').reduce((acc, curr) => acc + curr.weight, 0);
    const lastPurchaseDate = purchases.length > 0 ? new Date(purchases[0].purchaseDate).toLocaleDateString() : 'N/A';

    // Chart Data Preparation - Monthly Trend (Last 6 active months)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const trends = {};
    purchases.forEach(p => {
        const d = new Date(p.purchaseDate);
        const monthYear = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
        trends[monthYear] = (trends[monthYear] || 0) + p.amount;
    });
    const trendData = Object.keys(trends).reverse().map(k => ({ name: k, amount: trends[k] }));

    // Chart Data Preparation - Category Dist
    const categories = {};
    purchases.forEach(p => { categories[p.category] = (categories[p.category] || 0) + p.amount; });
    const categoryData = Object.keys(categories).map(k => ({ name: k, value: categories[k] }));

    const filteredPurchases = purchases.filter(p => 
        p.itemName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-dark text-white p-3 rounded-3 shadow-lg border-0" style={{ fontSize: '0.85rem' }}>
                    <p className="mb-1 text-muted text-uppercase fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>{label}</p>
                    <p className="mb-0 fw-bold fs-6" style={{ color: '#D4AF37' }}>
                        ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            {/* Header */}
            <div className="mb-4 pb-2">
                <button className="btn btn-link text-muted text-decoration-none p-0 mb-3 d-flex align-items-center" onClick={() => navigate('/customers')}>
                    <ArrowLeft size={16} className="me-1" /> Back to Customers
                </button>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                    <div className="d-flex align-items-center">
                        <div className="rounded-circle d-flex align-items-center justify-content-center me-4 shadow-sm" style={{ width: '64px', height: '64px', backgroundColor: '#111827', color: '#fff', fontSize: '1.5rem', fontWeight: 'bold' }}>
                            {customer.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>{customer.customerName}</h2>
                            <div className="d-flex gap-3 text-muted" style={{ fontSize: '0.9rem' }}>
                                <span className="d-flex align-items-center"><Phone size={14} className="me-1" /> {customer.mobileNumber}</span>
                                {customer.address && <span className="d-flex align-items-center"><MapPin size={14} className="me-1" /> {customer.address}</span>}
                                <span className="d-flex align-items-center"><Calendar size={14} className="me-1" /> Member since {new Date(customer.createdDate).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button className="btn btn-light border px-3 rounded-pill d-flex align-items-center" onClick={() => navigate('/purchases')}><Plus size={16} className="me-2" /> Add Purchase</button>
                        <div className="dropdown">
                            <button className="btn btn-outline-dark px-3 rounded-pill d-flex align-items-center dropdown-toggle" data-bs-toggle="dropdown"><Download size={16} className="me-2" /> Statement</button>
                            <ul className="dropdown-menu dropdown-menu-end shadow border-0" style={{ borderRadius: '12px' }}>
                                <li><button className="dropdown-item py-2" onClick={exportToPDF}>Export PDF</button></li>
                                <li><button className="dropdown-item py-2" onClick={exportToExcel}>Export Excel</button></li>
                            </ul>
                        </div>
                        <button className="btn btn-light text-danger border px-3 rounded-pill d-flex align-items-center" onClick={handleDelete}><Trash2 size={16} className="me-2" /> Delete</button>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="row g-4 mb-4">
                {[
                    { label: "Total Spent", value: `$${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <DollarSign size={20} /> },
                    { label: "Total Purchases", value: purchases.length, icon: <Activity size={20} /> },
                    { label: "Total Gold Purchased", value: `${totalGoldWeight.toLocaleString()}g`, icon: <Diamond size={20} /> },
                    { label: "Last Purchase", value: lastPurchaseDate, icon: <Calendar size={20} /> },
                ].map((stat, i) => (
                    <div key={i} className="col-md-3">
                        <div className="card h-100 p-4 hover-elevate border-0 shadow-sm" style={{ backgroundColor: i === 0 ? '#111827' : '#fff', color: i === 0 ? '#fff' : '#111827' }}>
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <h6 className={`fw-semibold mb-0 text-uppercase ${i === 0 ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>{stat.label}</h6>
                                <span className={i === 0 ? 'text-white-50' : 'text-muted opacity-50'}>{stat.icon}</span>
                            </div>
                            <h3 className="fw-bold mb-0" style={{ color: i === 0 ? '#D4AF37' : 'inherit' }}>{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Analytics Row */}
            {purchases.length > 0 && (
                <div className="row g-4 mb-4">
                    <div className="col-lg-8">
                        <div className="card p-4 h-100 hover-elevate shadow-sm">
                            <h6 className="fw-bold mb-4">Purchase History Trend</h6>
                            <div style={{ width: '100%', height: 250 }}>
                                <ResponsiveContainer>
                                    <AreaChart data={trendData} margin={{ top: 10, right: 0, bottom: 0, left: -20 }}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} tickFormatter={(val) => `$${val/1000}k`} />
                                        <RechartsTooltip content={<CustomTooltip />} />
                                        <Area type="monotone" dataKey="amount" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" activeDot={{ r: 6, fill: '#111827', stroke: '#D4AF37', strokeWidth: 2 }} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-4">
                        <div className="card p-4 h-100 hover-elevate shadow-sm">
                            <h6 className="fw-bold mb-4 text-center">Category Distribution</h6>
                            <div style={{ width: '100%', height: 200 }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip content={<CustomTooltip />} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="d-flex justify-content-center gap-3 mt-2">
                                {categoryData.map((entry, index) => (
                                    <div key={entry.name} className="d-flex align-items-center small text-muted">
                                        <span className="rounded-circle d-inline-block me-1" style={{ width: 10, height: 10, backgroundColor: COLORS[index % COLORS.length] }}></span>
                                        {entry.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* History Grid */}
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card p-0 overflow-hidden shadow-sm h-100">
                        <div className="card-header bg-white border-bottom p-3 d-flex justify-content-between align-items-center">
                            <h6 className="fw-bold mb-0 m-1">Transaction Log</h6>
                            <div className="input-group" style={{ maxWidth: '250px' }}>
                                <span className="input-group-text bg-white border-end-0 text-muted ps-3"><Search size={14} /></span>
                                <input 
                                    type="text" 
                                    className="form-control form-control-sm border-start-0 ps-0 shadow-none" 
                                    placeholder="Search items..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0 align-middle">
                                <thead>
                                    <tr>
                                        <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Date</th>
                                        <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Item</th>
                                        <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Category</th>
                                        <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Weight</th>
                                        <th className="px-4 py-3 bg-light text-muted border-0 text-end" style={{ fontSize: '0.75rem' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPurchases.map(p => (
                                        <tr key={p.purchaseId}>
                                            <td className="px-4 py-3 border-bottom text-muted" style={{ fontSize: '0.85rem' }}>{new Date(p.purchaseDate).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 border-bottom fw-medium text-dark">{p.itemName}</td>
                                            <td className="px-4 py-3 border-bottom">
                                                <span className="badge border fw-normal text-dark" style={{ backgroundColor: '#f9fafb' }}>{p.category}</span>
                                            </td>
                                            <td className="px-4 py-3 border-bottom text-muted">{p.weight}g</td>
                                            <td className="px-4 py-3 border-bottom text-end fw-bold text-success">${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    ))}
                                    {filteredPurchases.length === 0 && (
                                        <tr>
                                            <td colSpan="5" className="text-center py-5 text-muted">No transactions found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card p-4 shadow-sm h-100">
                        <h6 className="fw-bold mb-4">Activity Timeline</h6>
                        <div className="position-relative ms-2">
                            <div className="position-absolute h-100 border-start border-2 ms-2" style={{ borderColor: '#e5e7eb', zIndex: 0 }}></div>
                            
                            <div className="d-flex align-items-start mb-4 position-relative z-1">
                                <div className="rounded-circle mt-1 me-3 flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '18px', height: '18px', backgroundColor: '#111827', color: '#fff' }}><User size={10} /></div>
                                <div>
                                    <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>Profile Created</div>
                                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>{new Date(customer.createdDate).toLocaleDateString()}</div>
                                </div>
                            </div>

                            {purchases.slice(0, 5).map(p => (
                                <div key={p.purchaseId} className="d-flex align-items-start mb-4 position-relative z-1">
                                    <div className="rounded-circle mt-1 me-3 flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '18px', height: '18px', backgroundColor: '#D4AF37', color: '#fff' }}><Diamond size={10} /></div>
                                    <div>
                                        <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>Purchased {p.itemName}</div>
                                        <div className="text-success fw-bold" style={{ fontSize: '0.85rem' }}>${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{new Date(p.purchaseDate).toLocaleDateString()}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {purchases.length > 5 && (
                            <div className="text-center mt-3">
                                <span className="text-muted small">+{purchases.length - 5} more transactions</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDetails;
