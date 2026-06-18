import { useState, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Customers from './pages/Customers/Customers';
import CustomerDetails from './pages/Customers/CustomerDetails';
import Purchases from './pages/Purchases/Purchases';
import PurchaseDetails from './pages/Purchases/PurchaseDetails';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    return children;
};

const Layout = ({ children }) => {
    const [showMobile, setShowMobile] = useState(false);

    return (
        <div className="d-flex">
            <Sidebar showMobile={showMobile} />
            <div className="flex-grow-1">
                <Navbar toggleSidebar={() => setShowMobile(!showMobile)} />
                <div className="main-content px-4 pb-4" style={{ paddingTop: '88px' }}>
                    {children}
                </div>
            </div>
            
            {/* Mobile Backdrop */}
            {showMobile && (
                <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50 d-md-none" style={{ zIndex: 999 }} onClick={() => setShowMobile(false)}></div>
            )}
        </div>
    );
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute><Layout><Customers /></Layout></ProtectedRoute>} />
            <Route path="/customers/:id" element={<ProtectedRoute><Layout><CustomerDetails /></Layout></ProtectedRoute>} />
            <Route path="/purchases" element={<ProtectedRoute><Layout><Purchases /></Layout></ProtectedRoute>} />
            <Route path="/purchases/:id" element={<ProtectedRoute><Layout><PurchaseDetails /></Layout></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
