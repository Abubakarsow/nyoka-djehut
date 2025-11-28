
import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Dashboard from './components/Dashboard'
import Marketplace from './components/Marketplace'
import { AuthProvider, useAuth } from './context/AuthContext';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import RequireSuperAdmin from './components/RequireSuperAdmin';
import ListProduct from './components/ListProduct'
import ProductDetail from './components/ProductDetail'
import Profile from './components/Profile'
import Login from './components/Login'
import Signup from './components/Signup'
import ForgotPassword from './components/ForgotPassword'
import Navigation from './components/Navigation'
import VerifyEmail from './components/VerifyEmail'
import TransactionHistory from './components/TransactionHistory'
import FarmManagement from './components/FarmManagement'
import TraderDashboard from './components/TraderDashboard'


const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [authView, setAuthView] = useState<'login' | 'signup' | 'forgot'>('login');

  if (isAuthenticated) {
    return (
      <Router>
        <div className="app-container">
          <Navigation />
          <main className="main-content">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/list-product" element={<ListProduct />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/transactions" element={<TransactionHistory />} />
              <Route path="/my-farms" element={<FarmManagement />} />
              <Route path="/trader-dashboard" element={<TraderDashboard />} />
              <Route path="/super-admin" element={<RequireSuperAdmin><SuperAdminDashboard /></RequireSuperAdmin>} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    );
  }

  return (
    <Router>
      <div className="app-container auth-mode">
        <header className="app-header">
          <h1>Nyoka-Djehut</h1>
        </header>
        <main className="auth-main">
          <Routes>
            <Route path="/verify" element={<VerifyEmail />} />
            <Route path="*" element={
              authView === 'login' ? (
                <Login
                  onSwitchToSignup={() => setAuthView('signup')}
                  onSwitchToForgot={() => setAuthView('forgot')}
                />
              ) : authView === 'signup' ? (
                <Signup onSwitch={() => setAuthView('login')} />
              ) : (
                <ForgotPassword onBack={() => setAuthView('login')} />
              )
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
