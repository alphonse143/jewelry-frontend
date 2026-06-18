import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, ShoppingCart, FileText, Settings, LogOut, Hexagon } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ showMobile }) => {
    const location = useLocation();
    const { logout } = useContext(AuthContext);

    return (
        <div className={`sidebar-wrapper d-flex flex-column p-3 position-fixed h-100 shadow-lg ${showMobile ? 'show' : ''}`} style={{ width: '260px' }}>
            <a href="/" className="d-flex align-items-center mb-5 mt-3 px-3 text-decoration-none sidebar-brand">
                <Hexagon className="me-2" size={26} style={{ color: '#D4AF37' }} />
                <span className="fs-5">JewelCore</span>
            </a>
            
            <ul className="nav flex-column mb-auto gap-1">
                <li className="nav-item text-muted small fw-bold px-3 mb-2 mt-2 text-uppercase" style={{ letterSpacing: '1px', fontSize: '0.75rem' }}>Overview</li>
                <li>
                    <Link to="/" className={`d-flex align-items-center text-decoration-none sidebar-link ${location.pathname === '/' ? 'active' : ''}`}>
                        <LayoutDashboard className="me-3" size={18} /> Dashboard
                    </Link>
                </li>
                <li>
                    <Link to="/customers" className={`d-flex align-items-center text-decoration-none sidebar-link ${location.pathname.startsWith('/customers') ? 'active' : ''}`}>
                        <Users className="me-3" size={18} /> Customers
                    </Link>
                </li>
                <li>
                    <Link to="/purchases" className={`d-flex align-items-center text-decoration-none sidebar-link ${location.pathname.startsWith('/purchases') ? 'active' : ''}`}>
                        <ShoppingCart className="me-3" size={18} /> Purchases
                    </Link>
                </li>
                <li>
                    <Link to="/reports" className={`d-flex align-items-center text-decoration-none sidebar-link ${location.pathname.startsWith('/reports') ? 'active' : ''}`}>
                        <FileText className="me-3" size={18} /> Analytics & Reports
                    </Link>
                </li>

                <li className="nav-item text-muted small fw-bold px-3 mb-2 mt-4 text-uppercase" style={{ letterSpacing: '1px', fontSize: '0.75rem' }}>System</li>
                <li>
                    <Link to="/settings" className={`d-flex align-items-center text-decoration-none sidebar-link ${location.pathname.startsWith('/settings') ? 'active' : ''}`}>
                        <Settings className="me-3" size={18} /> Settings
                    </Link>
                </li>
                <li>
                    <button onClick={logout} className="d-flex align-items-center text-decoration-none sidebar-link w-100 text-start border-0 bg-transparent mt-1" style={{ color: '#ef4444' }}>
                        <LogOut className="me-3" size={18} /> Logout
                    </button>
                </li>
            </ul>

            <div className="mt-auto px-3 pb-3">
                <div className="bg-dark rounded-3 p-3 text-center" style={{ backgroundColor: 'rgba(255,255,255,0.05) !important' }}>
                    <small className="text-muted d-block mb-1">JewelCore Enterprise</small>
                    <span className="badge" style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)', color: '#D4AF37' }}>v2.0.1 PRO</span>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
