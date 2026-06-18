import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Users, CreditCard, Activity, ArrowUpRight, Diamond } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState({ customers: 0, todaySales: 0, monthlySales: 0, amount: 0 });
    const [recentCustomers, setRecentCustomers] = useState([]);
    const [recentPurchases, setRecentPurchases] = useState([]);
    const [trendData, setTrendData] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const customersRes = await api.get('/customers', { params: { page: 1, pageSize: 500 } });
                const customers = customersRes.data.items || [];
                
                const purchasesRes = await api.get('/purchases', { params: { page: 1, pageSize: 1000 } });
                const purchases = purchasesRes.data.items || [];
                
                const totalAmount = purchases.reduce((acc, curr) => acc + curr.amount, 0);
                
                const today = new Date().toISOString().split('T')[0];
                const todaySales = purchases.filter(p => new Date(p.purchaseDate).toISOString().split('T')[0] === today).length;
                
                const currentMonth = new Date().getMonth();
                const monthlySales = purchases.filter(p => new Date(p.purchaseDate).getMonth() === currentMonth).length;

                setStats({
                    customers: customersRes.data.totalCount || customers.length,
                    todaySales,
                    monthlySales,
                    amount: totalAmount
                });

                setRecentCustomers(customers.slice(0, 5));
                setRecentPurchases(purchases.slice(0, 5));

                const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                const trends = {};
                purchases.forEach(p => {
                    const d = new Date(p.purchaseDate);
                    const monthStr = monthNames[d.getMonth()];
                    trends[monthStr] = (trends[monthStr] || 0) + p.amount;
                });
                
                const formattedTrends = Object.keys(trends).map(k => ({ name: k, revenue: trends[k] }));
                setTrendData(formattedTrends);

            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
            }
        };

        fetchDashboardData();
    }, []);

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
        <div>
            <div className="d-flex justify-content-between align-items-end mb-4 pb-2">
                <div>
                    <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Overview</h2>
                    <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Track your business performance and recent transactions.</p>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/customers" className="btn btn-outline-dark px-3 rounded-pill fw-medium" style={{ fontSize: '0.85rem' }}>Add Customer</Link>
                    <Link to="/purchases" className="btn btn-primary px-3 rounded-pill fw-medium" style={{ fontSize: '0.85rem', backgroundColor: '#111827' }}>Add Purchase</Link>
                </div>
            </div>

            {/* Top Statistics Cards */}
            <div className="row g-4 mb-5">
                {[
                    { label: "Total Revenue", value: `$${stats.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: <Activity size={20} />, trend: "+12.5%" },
                    { label: "Total Customers", value: stats.customers, icon: <Users size={20} />, trend: "+4.1%" },
                    { label: "Monthly Purchases", value: stats.monthlySales, icon: <CreditCard size={20} />, trend: "+18.2%" },
                    { label: "Today's Purchases", value: stats.todaySales, icon: <Diamond size={20} />, trend: "Steady" },
                ].map((stat, i) => (
                    <div key={i} className="col-md-3">
                        <div className="card h-100 p-4 hover-elevate">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <h6 className="text-muted fw-semibold mb-0" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{stat.label}</h6>
                                <span className="text-muted opacity-50">{stat.icon}</span>
                            </div>
                            <h3 className="fw-bold mb-2" style={{ letterSpacing: '-1px' }}>{stat.value}</h3>
                            <div className="d-flex align-items-center text-success fw-medium" style={{ fontSize: '0.8rem' }}>
                                <ArrowUpRight size={14} className="me-1" />
                                {stat.trend} <span className="text-muted ms-1 fw-normal">vs last month</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Revenue Analytics Chart */}
            <div className="card mb-5 p-4 hover-elevate">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold mb-0">Revenue Analytics</h5>
                    <select className="form-select form-select-sm border-0 bg-light w-auto fw-medium text-muted">
                        <option>Last 6 Months</option>
                        <option>This Year</option>
                    </select>
                </div>
                <div style={{ width: '100%', height: 320 }}>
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
                            <Tooltip content={<CustomTooltip />} />
                            <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" activeDot={{ r: 6, fill: '#111827', stroke: '#D4AF37', strokeWidth: 2 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bottom Section: Recent Activity */}
            <div className="row g-4">
                <div className="col-md-6">
                    <div className="card h-100 p-0 hover-elevate overflow-hidden">
                        <div className="card-header bg-white border-bottom-0 p-4 pb-2">
                            <div className="d-flex justify-content-between align-items-center">
                                <h6 className="fw-bold mb-0">Recent Customers</h6>
                                <Link to="/customers" className="text-decoration-none fw-medium" style={{ color: '#D4AF37', fontSize: '0.85rem' }}>View all</Link>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead>
                                    <tr>
                                        <th className="px-4 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Customer</th>
                                        <th className="px-4 border-0 text-muted text-end" style={{ fontSize: '0.75rem' }}>Joined</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentCustomers.map(c => (
                                        <tr key={c.customerId}>
                                            <td className="px-4 border-0 py-3">
                                                <div className="d-flex align-items-center">
                                                    <div className="rounded-circle d-flex align-items-center justify-content-center me-3 text-white fw-bold shadow-sm" style={{ width: '36px', height: '36px', backgroundColor: '#111827', fontSize: '0.85rem' }}>
                                                        {c.customerName.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{c.customerName}</div>
                                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{c.mobileNumber}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 border-0 py-3 text-end text-muted align-middle" style={{ fontSize: '0.85rem' }}>
                                                {new Date(c.createdDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100 p-0 hover-elevate overflow-hidden">
                        <div className="card-header bg-white border-bottom-0 p-4 pb-2">
                            <div className="d-flex justify-content-between align-items-center">
                                <h6 className="fw-bold mb-0">Recent Purchases</h6>
                                <Link to="/purchases" className="text-decoration-none fw-medium" style={{ color: '#D4AF37', fontSize: '0.85rem' }}>View all</Link>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0">
                                <thead>
                                    <tr>
                                        <th className="px-4 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Transaction</th>
                                        <th className="px-4 border-0 text-muted text-end" style={{ fontSize: '0.75rem' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentPurchases.map(p => (
                                        <tr key={p.purchaseId}>
                                            <td className="px-4 border-0 py-3">
                                                <div className="d-flex align-items-center">
                                                    <div className="rounded d-flex align-items-center justify-content-center me-3" style={{ width: '36px', height: '36px', backgroundColor: 'rgba(212, 175, 55, 0.1)', color: '#D4AF37' }}>
                                                        <Diamond size={16} />
                                                    </div>
                                                    <div>
                                                        <div className="fw-semibold text-dark" style={{ fontSize: '0.9rem' }}>{p.itemName}</div>
                                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{p.customerName}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 border-0 py-3 text-end align-middle">
                                                <div className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                                <div className="text-muted" style={{ fontSize: '0.75rem' }}>{new Date(p.purchaseDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            
        </div>
    );
};

export default Dashboard;
