import { useState } from 'react';
import { Store, Users, FileText, Database, Shield, Save, UploadCloud, Cloud, Download, Trash2, Key, Monitor, Activity, CheckCircle, AlertCircle } from 'lucide-react';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('shop');

    const renderContent = () => {
        switch(activeTab) {
            case 'shop':
                return (
                    <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
                        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                            <h5 className="fw-bold mb-0">Shop Information</h5>
                            <button className="btn btn-primary rounded-pill px-4 d-flex align-items-center">
                                <Save size={16} className="me-2" /> Save Profile
                            </button>
                        </div>
                        
                        <div className="row g-5">
                            <div className="col-md-4">
                                <label className="form-label fw-semibold text-dark mb-3 d-block">Shop Logo</label>
                                <div className="border border-2 border-dashed rounded-4 p-5 text-center" style={{ borderColor: '#e5e7eb', backgroundColor: '#f9fafb', cursor: 'pointer' }}>
                                    <div className="rounded-circle bg-white shadow-sm d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '48px', height: '48px', color: '#D4AF37' }}>
                                        <UploadCloud size={24} />
                                    </div>
                                    <h6 className="fw-semibold text-dark mb-1">Click to upload</h6>
                                    <p className="text-muted small mb-0">SVG, PNG, JPG (max. 800x400px)</p>
                                </div>
                            </div>
                            
                            <div className="col-md-8">
                                <div className="row g-4">
                                    <div className="col-md-6 form-floating">
                                        <input type="text" className="form-control bg-light border-0 shadow-none" id="shopName" defaultValue="JewelCore Flagship" />
                                        <label htmlFor="shopName">Shop Name</label>
                                    </div>
                                    <div className="col-md-6 form-floating">
                                        <input type="text" className="form-control bg-light border-0 shadow-none" id="ownerName" defaultValue="Jane Doe" />
                                        <label htmlFor="ownerName">Owner Name</label>
                                    </div>
                                    <div className="col-md-6 form-floating">
                                        <input type="email" className="form-control bg-light border-0 shadow-none" id="email" defaultValue="admin@jewelcore.com" />
                                        <label htmlFor="email">Email Address</label>
                                    </div>
                                    <div className="col-md-6 form-floating">
                                        <input type="text" className="form-control bg-light border-0 shadow-none" id="mobile" defaultValue="+1 (555) 123-4567" />
                                        <label htmlFor="mobile">Mobile Number</label>
                                    </div>
                                    <div className="col-12 form-floating">
                                        <textarea className="form-control bg-light border-0 shadow-none" id="address" style={{ height: '100px' }} defaultValue="123 Diamond Avenue, Suite 400, New York, NY 10001"></textarea>
                                        <label htmlFor="address">Business Address</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'users':
                return (
                    <div className="card border-0 shadow-sm p-0 rounded-4 overflow-hidden bg-white">
                        <div className="p-4 border-bottom d-flex justify-content-between align-items-center bg-white">
                            <div>
                                <h5 className="fw-bold mb-1">User Management</h5>
                                <p className="text-muted small mb-0">Manage staff access and assign operational roles.</p>
                            </div>
                            <button className="btn btn-dark rounded-pill px-4">Create User</button>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover mb-0 align-middle">
                                <thead className="bg-light">
                                    <tr>
                                        <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>User</th>
                                        <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Role</th>
                                        <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Status</th>
                                        <th className="px-4 py-3 border-0 text-end text-muted" style={{ fontSize: '0.75rem' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold text-dark">Jane Doe</div>
                                            <div className="text-muted small">admin@jewelcore.com</div>
                                        </td>
                                        <td className="px-4 py-3"><span className="badge bg-dark text-white fw-normal px-2 py-1">Owner / Admin</span></td>
                                        <td className="px-4 py-3"><span className="text-success small fw-bold d-flex align-items-center"><CheckCircle size={14} className="me-1" /> Active</span></td>
                                        <td className="px-4 py-3 text-end">
                                            <button className="btn btn-sm btn-light border text-muted me-2">Edit</button>
                                            <button className="btn btn-sm btn-light border text-muted">Password</button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="px-4 py-3">
                                            <div className="fw-bold text-dark">Michael Scott</div>
                                            <div className="text-muted small">m.scott@jewelcore.com</div>
                                        </td>
                                        <td className="px-4 py-3"><span className="badge bg-light text-dark border fw-normal px-2 py-1">Store Manager</span></td>
                                        <td className="px-4 py-3"><span className="text-success small fw-bold d-flex align-items-center"><CheckCircle size={14} className="me-1" /> Active</span></td>
                                        <td className="px-4 py-3 text-end">
                                            <button className="btn btn-sm btn-light border text-muted me-2">Edit</button>
                                            <button className="btn btn-sm btn-light border text-muted me-2">Password</button>
                                            <button className="btn btn-sm btn-outline-danger border-0"><Trash2 size={14}/></button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case 'reports':
                return (
                    <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
                        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                            <h5 className="fw-bold mb-0">Report Settings</h5>
                            <button className="btn btn-primary rounded-pill px-4">Save Configuration</button>
                        </div>
                        <div className="row g-4">
                            <div className="col-md-6">
                                <label className="form-label fw-semibold text-dark mb-3">Currency Symbol</label>
                                <select className="form-select bg-light border-0 shadow-none py-3">
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                    <option value="INR">INR (₹)</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label fw-semibold text-dark mb-3">Date Format</label>
                                <select className="form-select bg-light border-0 shadow-none py-3">
                                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 12/31/2026)</option>
                                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 31/12/2026)</option>
                                    <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-12-31)</option>
                                </select>
                            </div>
                            <div className="col-12 mt-4">
                                <label className="form-label fw-semibold text-dark mb-3">Export Preferences</label>
                                <div className="d-flex flex-column gap-3">
                                    <div className="form-check form-switch d-flex align-items-center">
                                        <input className="form-check-input mt-0 me-3" type="checkbox" id="ex1" defaultChecked style={{ width: '40px', height: '20px' }} />
                                        <label className="form-check-label text-dark" htmlFor="ex1">Include Shop Logo on PDF Invoices</label>
                                    </div>
                                    <div className="form-check form-switch d-flex align-items-center">
                                        <input className="form-check-input mt-0 me-3" type="checkbox" id="ex2" defaultChecked style={{ width: '40px', height: '20px' }} />
                                        <label className="form-check-label text-dark" htmlFor="ex2">Include Tax Breakdown on Receipts</label>
                                    </div>
                                    <div className="form-check form-switch d-flex align-items-center">
                                        <input className="form-check-input mt-0 me-3" type="checkbox" id="ex3" style={{ width: '40px', height: '20px' }} />
                                        <label className="form-check-label text-dark" htmlFor="ex3">Auto-email receipts to customers upon creation</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'backup':
                return (
                    <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
                        <div className="mb-4 pb-3 border-bottom">
                            <h5 className="fw-bold mb-1">Database Backup & Restore</h5>
                            <p className="text-muted small mb-0">Secure your business data. Store backups in a safe, external location.</p>
                        </div>
                        
                        <div className="bg-light p-4 rounded-4 mb-4 d-flex justify-content-between align-items-center border" style={{ borderColor: '#e5e7eb' }}>
                            <div className="d-flex align-items-center">
                                <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center me-3" style={{ width: '40px', height: '40px' }}><CheckCircle size={20} /></div>
                                <div>
                                    <h6 className="fw-bold text-dark mb-1">System Healthy</h6>
                                    <div className="text-muted small">Last Backup: <strong>June 18, 2026 - 10:42 AM</strong></div>
                                </div>
                            </div>
                            <span className="badge bg-success bg-opacity-10 text-success border border-success">Automated Daily Backups: ON</span>
                        </div>

                        <div className="row g-4">
                            <div className="col-md-4">
                                <button className="btn btn-dark w-100 p-4 rounded-4 text-center hover-elevate d-flex flex-column align-items-center justify-content-center h-100 border-0">
                                    <Cloud size={32} className="mb-3" style={{ color: '#D4AF37' }} />
                                    <h6 className="fw-bold text-white mb-1">Backup Now</h6>
                                    <span className="text-white-50 small fw-normal">Trigger immediate cloud backup</span>
                                </button>
                            </div>
                            <div className="col-md-4">
                                <button className="btn btn-outline-dark w-100 p-4 rounded-4 text-center hover-elevate d-flex flex-column align-items-center justify-content-center h-100 border border-2">
                                    <Download size={32} className="mb-3 text-dark" />
                                    <h6 className="fw-bold text-dark mb-1">Download Copy</h6>
                                    <span className="text-muted small fw-normal">Download .bak file to local disk</span>
                                </button>
                            </div>
                            <div className="col-md-4">
                                <button className="btn btn-light w-100 p-4 rounded-4 text-center hover-elevate d-flex flex-column align-items-center justify-content-center h-100 border border-2 border-danger border-opacity-25">
                                    <UploadCloud size={32} className="mb-3 text-danger" />
                                    <h6 className="fw-bold text-danger mb-1">Restore Database</h6>
                                    <span className="text-danger opacity-75 small fw-normal">Overwrites current system data</span>
                                </button>
                            </div>
                        </div>
                    </div>
                );
            case 'security':
                return (
                    <div className="row g-4">
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white h-100">
                                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                    <h5 className="fw-bold mb-0">Change Password</h5>
                                </div>
                                <div className="form-floating mb-3">
                                    <input type="password" className="form-control bg-light border-0 shadow-none" id="curPass" placeholder="Current Password" />
                                    <label htmlFor="curPass">Current Password</label>
                                </div>
                                <div className="form-floating mb-3">
                                    <input type="password" className="form-control bg-light border-0 shadow-none" id="newPass" placeholder="New Password" />
                                    <label htmlFor="newPass">New Password</label>
                                </div>
                                <div className="form-floating mb-4">
                                    <input type="password" className="form-control bg-light border-0 shadow-none" id="conPass" placeholder="Confirm Password" />
                                    <label htmlFor="conPass">Confirm Password</label>
                                </div>
                                <button className="btn btn-dark w-100 rounded-pill py-2 fw-semibold">Update Password</button>
                            </div>
                        </div>
                        
                        <div className="col-lg-6">
                            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white h-100">
                                <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
                                    <h5 className="fw-bold mb-0">Session Management</h5>
                                </div>
                                <div className="d-flex flex-column gap-3">
                                    <div className="p-3 border rounded-3 d-flex justify-content-between align-items-center bg-light">
                                        <div className="d-flex align-items-center">
                                            <Monitor size={20} className="text-dark me-3" />
                                            <div>
                                                <div className="fw-bold text-dark small">Windows 11 • Chrome</div>
                                                <div className="text-success small fw-semibold">Active Now</div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 border rounded-3 d-flex justify-content-between align-items-center">
                                        <div className="d-flex align-items-center">
                                            <Monitor size={20} className="text-muted me-3" />
                                            <div>
                                                <div className="fw-bold text-dark small">MacBook Pro • Safari</div>
                                                <div className="text-muted small">Last seen 2 days ago (NY, USA)</div>
                                            </div>
                                        </div>
                                        <button className="btn btn-sm btn-outline-danger border-0 fw-semibold">Revoke</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-12">
                            <div className="card border-0 shadow-sm p-0 rounded-4 bg-white overflow-hidden">
                                <div className="p-4 border-bottom bg-white">
                                    <h5 className="fw-bold mb-0">Recent Login Activity</h5>
                                </div>
                                <div className="table-responsive">
                                    <table className="table table-hover mb-0 align-middle">
                                        <thead className="bg-light">
                                            <tr>
                                                <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Timestamp</th>
                                                <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>Status</th>
                                                <th className="px-4 py-3 border-0 text-muted" style={{ fontSize: '0.75rem' }}>IP Address</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td className="px-4 py-3 text-muted small">June 18, 2026 09:14 AM</td>
                                                <td className="px-4 py-3 text-success small fw-bold"><CheckCircle size={14} className="me-1" /> Success</td>
                                                <td className="px-4 py-3 text-muted small font-monospace">192.168.1.45</td>
                                            </tr>
                                            <tr>
                                                <td className="px-4 py-3 text-muted small">June 17, 2026 11:22 PM</td>
                                                <td className="px-4 py-3 text-danger small fw-bold"><AlertCircle size={14} className="me-1" /> Failed Attempt</td>
                                                <td className="px-4 py-3 text-muted small font-monospace">10.0.0.5</td>
                                            </tr>
                                            <tr>
                                                <td className="px-4 py-3 text-muted small">June 17, 2026 08:00 AM</td>
                                                <td className="px-4 py-3 text-success small fw-bold"><CheckCircle size={14} className="me-1" /> Success</td>
                                                <td className="px-4 py-3 text-muted small font-monospace">192.168.1.45</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="position-relative" style={{ minHeight: '80vh' }}>
            <div className="mb-4 pb-2">
                <h2 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>System Settings</h2>
                <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>Configure global parameters, manage users, and secure your data.</p>
            </div>

            <div className="row g-4">
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm rounded-4 p-2 bg-white sticky-top" style={{ top: '100px' }}>
                        <div className="nav flex-column nav-pills gap-1">
                            <button 
                                className={`nav-link text-start px-3 py-3 fw-semibold d-flex align-items-center rounded-3 ${activeTab === 'shop' ? 'active bg-dark text-white' : 'text-dark bg-transparent border-0'}`} 
                                onClick={() => setActiveTab('shop')}
                            >
                                <Store size={18} className="me-3" style={{ color: activeTab === 'shop' ? '#D4AF37' : 'inherit' }} /> Shop Information
                            </button>
                            <button 
                                className={`nav-link text-start px-3 py-3 fw-semibold d-flex align-items-center rounded-3 ${activeTab === 'users' ? 'active bg-dark text-white' : 'text-dark bg-transparent border-0'}`} 
                                onClick={() => setActiveTab('users')}
                            >
                                <Users size={18} className="me-3" style={{ color: activeTab === 'users' ? '#D4AF37' : 'inherit' }} /> User Management
                            </button>
                            <button 
                                className={`nav-link text-start px-3 py-3 fw-semibold d-flex align-items-center rounded-3 ${activeTab === 'reports' ? 'active bg-dark text-white' : 'text-dark bg-transparent border-0'}`} 
                                onClick={() => setActiveTab('reports')}
                            >
                                <FileText size={18} className="me-3" style={{ color: activeTab === 'reports' ? '#D4AF37' : 'inherit' }} /> Report Settings
                            </button>
                            <button 
                                className={`nav-link text-start px-3 py-3 fw-semibold d-flex align-items-center rounded-3 ${activeTab === 'backup' ? 'active bg-dark text-white' : 'text-dark bg-transparent border-0'}`} 
                                onClick={() => setActiveTab('backup')}
                            >
                                <Database size={18} className="me-3" style={{ color: activeTab === 'backup' ? '#D4AF37' : 'inherit' }} /> Backup & Restore
                            </button>
                            <button 
                                className={`nav-link text-start px-3 py-3 fw-semibold d-flex align-items-center rounded-3 ${activeTab === 'security' ? 'active bg-dark text-white' : 'text-dark bg-transparent border-0'}`} 
                                onClick={() => setActiveTab('security')}
                            >
                                <Shield size={18} className="me-3" style={{ color: activeTab === 'security' ? '#D4AF37' : 'inherit' }} /> Security
                            </button>
                        </div>
                    </div>
                </div>
                
                <div className="col-md-9">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default Settings;
