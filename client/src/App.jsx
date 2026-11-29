import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Campaigns from './pages/Campaigns';
import CampaignDetails from './pages/CampaignDetails';
import Donate from './pages/Donate';
import DonorDashboard from './pages/DonorDashboard';
import DonationHistory from './pages/DonationHistory';
import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';
import Transparency from './pages/Transparency';
import AdminDashboard from './pages/AdminDashboard';

// Styles
import './styles/index.css';

// Auto-scroll to top on route navigation
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// 404 Fallback
const NotFound = () => (
  <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
    <h1 style={{ fontSize: '3rem', color: 'var(--navy-900)', marginBottom: '1rem' }}>404</h1>
    <h2 style={{ fontSize: '1.5rem', color: 'var(--navy-700)', marginBottom: '1rem' }}>Page Not Found</h2>
    <p style={{ color: 'var(--navy-500)', marginBottom: '2rem' }}>
      The page you are looking for does not exist or has been moved.
    </p>
    <Link to="/" className="btn btn-primary">
      Return to Home
    </Link>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <WalletProvider>
        <Router>
          <ScrollToTop />
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/campaigns" element={<Campaigns />} />
                <Route path="/campaigns/:id" element={<CampaignDetails />} />
                <Route path="/donate" element={<Donate />} />
                <Route path="/dashboard" element={<DonorDashboard />} />
                <Route path="/history" element={<DonationHistory />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<About />} />
                <Route path="/transparency" element={<Transparency />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </WalletProvider>
    </AuthProvider>
  );
}

export default App;
