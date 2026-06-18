import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Bell, Menu } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
    const { user, logout } = useContext(AuthContext);

    return (
        <nav className="top-navbar d-flex align-items-center justify-content-between px-4 position-fixed w-100">
            <div className="d-flex align-items-center">
                <button className="btn btn-link text-dark d-md-none me-3 p-0" onClick={toggleSidebar}>
                    <Menu size={24} />
                </button>
            </div>

            <div className="d-flex align-items-center gap-4">
                <button className="btn btn-link text-dark position-relative p-0 border-0">
                    <Bell size={20} className="text-muted" />
                    <span className="position-absolute top-0 start-100 translate-middle p-1 rounded-circle" style={{ backgroundColor: '#ef4444', border: '2px solid #fff' }}></span>
                </button>
                
                <div className="dropdown">
                    <button className="btn btn-link text-decoration-none text-dark d-flex align-items-center gap-2 p-0 border-0" type="button" data-bs-toggle="dropdown">
                        <div className="rounded-circle d-flex align-items-center justify-content-center text-dark" style={{ width: '34px', height: '34px', backgroundColor: '#f3f4f6', fontWeight: '600', border: '1px solid #e5e7eb' }}>
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <span className="d-none d-md-inline fw-semibold" style={{ fontSize: '0.9rem' }}>{user?.username}</span>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 mt-3" style={{ borderRadius: '12px', minWidth: '200px' }}>
                        <li><div className="dropdown-header py-2 text-dark">Signed in as <br/><strong className="fs-6">{user?.username}</strong></div></li>
                        <li><hr className="dropdown-divider opacity-50" /></li>
                        <li><a className="dropdown-item py-2" href="/settings">Account Settings</a></li>
                        <li><button className="dropdown-item py-2 text-danger" onClick={logout}>Sign Out</button></li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
