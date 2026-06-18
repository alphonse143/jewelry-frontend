import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Calendar, Download, Printer, Filter, DollarSign, Activity } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const Reports = () => {
    const [purchases, setPurchases] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [filterType, setFilterType] = useState('monthly'); // daily, monthly, custom
    
    // Custom Date Range
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [purchases, filterType, startDate, endDate]);

    const fetchData = async () => {
        try {
            // Fetch all purchases for analytics (ideally would be handled by API endpoints in a real large-scale app)
            const { data } = await api.get('/purchases', { params: { page: 1, pageSize: 5000 } });
            setPurchases(data.items || data);
        } catch (err) {
            console.error("Failed to fetch report data", err);
        }
    };

    const applyFilters = () => {
        const today = new Date();
        today.setHours(0,0,0,0);
        
        let filtered = [...purchases];

        if (filterType === 'daily') {
            filtered = purchases.filter(p => new Date(p.purchaseDate) >= today);
        } else if (filterType === 'monthly') {
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            filtered = purchases.filter(p => new Date(p.purchaseDate) >= startOfMonth);
        } else if (filterType === 'custom') {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23,59,59,999);
            filtered = purchases.filter(p => {
                const pd = new Date(p.purchaseDate);
                return pd >= start && pd <= end;
            });
        }
        
        // Sort descending
        filtered.sort((a,b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
        setFilteredData(filtered);
    };

    const totalRevenue = filteredData.reduce((acc, curr) => acc + curr.amount, 0);
    const totalWeight = filteredData.reduce((acc, curr) => acc + curr.weight, 0);

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text(`JewelCore Analytics - ${filterType.toUpperCase()} REPORT`, 14, 15);
        doc.setFontSize(10);
        doc.text(`Total Revenue: $${totalRevenue.toFixed(2)} | Transactions: ${filteredData.length}`, 14, 22);
        
        const tableColumn = ["Date", "Customer", "Item", "Category", "Weight (g)", "Amount ($)"];
        const tableRows = filteredData.map(p => [
            new Date(p.purchaseDate).toLocaleDateString(),
            p.customerName,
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
            headStyles: { fillColor: [17, 24, 39] } // Dark header
        });
        doc.save(`jewelcore_report_${filterType}.pdf`);
    };

    const exportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(filteredData.map(p => ({
            Date: new Date(p.purchaseDate).toLocaleDateString(),
            Customer: p.customerName,
            Item: p.itemName,
            Category: p.category,
            Weight: p.weight,
            Amount: p.amount
        })));
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Report");
        XLSX.writeFile(wb, `jewelcore_report_${filterType}.xlsx`);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-end mb-4 pb-2 gap-3 d-print-none">
                <div>
                    <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Analytics & Reports</h2>
                    <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Generate tax-ready financial breakdowns.</p>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-dark d-flex align-items-center px-3 rounded-pill" onClick={handlePrint}>
                        <Printer size={16} className="me-2" /> Print
                    </button>
                    <div className="dropdown">
                        <button className="btn btn-primary d-flex align-items-center px-3 rounded-pill dropdown-toggle" type="button" data-bs-toggle="dropdown">
                            <Download size={16} className="me-2" /> Export
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow border-0" style={{ borderRadius: '12px' }}>
                            <li><button className="dropdown-item py-2" onClick={exportToPDF}>Download as PDF</button></li>
                            <li><button className="dropdown-item py-2" onClick={exportToExcel}>Download as Excel</button></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-4 d-print-none">
                <div className="col-lg-12">
                    <div className="card border-0 shadow-sm p-4 rounded-4">
                        <div className="d-flex flex-column flex-sm-row flex-wrap align-items-start align-items-sm-end gap-3">
                            <div className="w-100" style={{ maxWidth: '250px' }}>
                                <label className="form-label text-muted fw-bold small text-uppercase" style={{ letterSpacing: '0.5px' }}><Filter size={14} className="me-1"/> Time Period</label>
                                <select className="form-select bg-light border-0 shadow-none" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                                    <option value="daily">Today's Activity</option>
                                    <option value="monthly">This Month</option>
                                    <option value="custom">Custom Range</option>
                                </select>
                            </div>

                            {filterType === 'custom' && (
                                <>
                                    <div className="w-100" style={{ maxWidth: '200px' }}>
                                        <label className="form-label text-muted fw-bold small text-uppercase">Start Date</label>
                                        <input type="date" className="form-control bg-light border-0 shadow-none" value={startDate} onChange={e => setStartDate(e.target.value)} />
                                    </div>
                                    <div className="w-100" style={{ maxWidth: '200px' }}>
                                        <label className="form-label text-muted fw-bold small text-uppercase">End Date</label>
                                        <input type="date" className="form-control bg-light border-0 shadow-none" value={endDate} onChange={e => setEndDate(e.target.value)} />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Print Header */}
            <div className="d-none d-print-block mb-4">
                <h2>JewelCore Report: {filterType.toUpperCase()}</h2>
                <p className="text-muted">Generated on {new Date().toLocaleDateString()}</p>
            </div>

            <div className="row g-4 mb-4">
                <div className="col-md-4">
                    <div className="card p-4 hover-elevate border-0" style={{ backgroundColor: '#111827', color: '#fff' }}>
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <h6 className="fw-semibold mb-0 text-white-50 text-uppercase" style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>Generated Revenue</h6>
                            <span className="text-white-50"><DollarSign size={20} /></span>
                        </div>
                        <h3 className="fw-bold mb-0" style={{ color: '#D4AF37' }}>${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card p-4 hover-elevate border-0 shadow-sm bg-white">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <h6 className="fw-semibold mb-0 text-muted text-uppercase" style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>Transactions</h6>
                            <span className="text-muted opacity-50"><Activity size={20} /></span>
                        </div>
                        <h3 className="fw-bold mb-0 text-dark">{filteredData.length} <span className="fs-6 text-muted fw-normal">sales</span></h3>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card p-4 hover-elevate border-0 shadow-sm bg-white">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                            <h6 className="fw-semibold mb-0 text-muted text-uppercase" style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>Total Weight Sold</h6>
                            <span className="text-muted opacity-50"><Calendar size={20} /></span>
                        </div>
                        <h3 className="fw-bold mb-0 text-dark">{totalWeight.toLocaleString(undefined, { maximumFractionDigits: 2 })} <span className="fs-6 text-muted fw-normal">grams</span></h3>
                    </div>
                </div>
            </div>

            <div className="card p-0 overflow-hidden shadow-sm border-0">
                <div className="card-header bg-white border-bottom p-3">
                    <h6 className="fw-bold mb-0 m-1">Transaction Breakdown</h6>
                </div>
                <div className="table-responsive">
                    <table className="table table-hover mb-0 align-middle">
                        <thead>
                            <tr>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Date</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Customer</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Item</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Category</th>
                                <th className="px-4 py-3 bg-light text-muted border-0" style={{ fontSize: '0.75rem' }}>Weight</th>
                                <th className="px-4 py-3 bg-light text-muted border-0 text-end" style={{ fontSize: '0.75rem' }}>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map(p => (
                                <tr key={p.purchaseId}>
                                    <td className="px-4 py-3 border-bottom text-muted" style={{ fontSize: '0.85rem' }}>{new Date(p.purchaseDate).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 border-bottom fw-medium text-dark">{p.customerName}</td>
                                    <td className="px-4 py-3 border-bottom text-dark">{p.itemName}</td>
                                    <td className="px-4 py-3 border-bottom">
                                        <span className="badge border fw-normal text-dark" style={{ backgroundColor: '#f9fafb' }}>{p.category}</span>
                                    </td>
                                    <td className="px-4 py-3 border-bottom text-muted">{p.weight}g</td>
                                    <td className="px-4 py-3 border-bottom text-end fw-bold text-success">${p.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                </tr>
                            ))}
                            {filteredData.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">No transactions found for this period.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;
