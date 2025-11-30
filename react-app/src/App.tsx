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

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Auth Route Component (redirects to dashboard if already logged in)
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Router>
      <div className={`app-container ${!isAuthenticated ? 'auth-mode' : ''}`}>
        {!isAuthenticated && (
          <header className="app-header">
            <h1>Nyoka-Djehut</h1>
          </header>
        )}

        {isAuthenticated && <Navigation />}

        <main className={isAuthenticated ? "main-content" : "auth-main"}>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={
              <AuthRoute>
                <Login />
              </AuthRoute>
            } />
            <Route path="/signup" element={
              <AuthRoute>
                <Signup />
              </AuthRoute>
            } />
            <Route path="/forgot-password" element={
              <AuthRoute>
                <ForgotPassword />
              </AuthRoute>
            } />
            <Route path="/verify" element={<VerifyEmail />} />

            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/marketplace" element={
              <ProtectedRoute>
                <Marketplace />
              </ProtectedRoute>
            } />
            <Route path="/list-product" element={
              <ProtectedRoute>
                <ListProduct />
              </ProtectedRoute>
            } />
            <Route path="/product/:id" element={
              <ProtectedRoute>
                <ProductDetail />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/transactions" element={
              <ProtectedRoute>
                <TransactionHistory />
              </ProtectedRoute>
            } />
            <Route path="/my-farms" element={
              <ProtectedRoute>
                <FarmManagement />
              </ProtectedRoute>
            } />
            <Route path="/trader-dashboard" element={
              <ProtectedRoute>
                <TraderDashboard />
              </ProtectedRoute>
            } />
            <Route path="/super-admin" element={
              <ProtectedRoute>
                <RequireSuperAdmin>
                  <SuperAdminDashboard />
                </RequireSuperAdmin>
              </ProtectedRoute>
            } />

            {/* Default Route */}
            <Route path="/" element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
            } />
            <Route path="*" element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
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
