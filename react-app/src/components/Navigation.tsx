import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation: React.FC = () => {
    const { logout, user } = useAuth();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isActive = (path: string) => location.pathname === path;

    const handleLinkClick = () => {
        setIsMenuOpen(false);
    };

    return (
        <nav className="app-navigation">
            <div className="nav-container">
                <div className="nav-brand">
                    <Link to="/dashboard">
                        <h1>Nyoka-Djehut</h1>
                    </Link>
                </div>

                {/* Hamburger Menu Button */}
                <button
                    className={`hamburger-menu ${isMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
                    <Link
                        to="/dashboard"
                        className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                        onClick={handleLinkClick}
                    >
                        🏠 Dashboard
                    </Link>
                    <Link
                        to="/marketplace"
                        className={`nav-link ${isActive('/marketplace') ? 'active' : ''}`}
                        onClick={handleLinkClick}
                    >
                        🛒 Marketplace
                    </Link>
                    <Link
                        to="/list-product"
                        className={`nav-link ${isActive('/list-product') ? 'active' : ''}`}
                        onClick={handleLinkClick}
                    >
                        ➕ List Product
                    </Link>
                    <Link
                        to="/transactions"
                        className={`nav-link ${isActive('/transactions') ? 'active' : ''}`}
                        onClick={handleLinkClick}
                    >
                        📊 Transactions
                    </Link>
                    {user?.role === 'Farmer' && (
                        <Link
                            to="/my-farms"
                            className={`nav-link ${isActive('/my-farms') ? 'active' : ''}`}
                            onClick={handleLinkClick}
                        >
                            🌾 My Farms
                        </Link>
                    )}
                    {user?.role === 'Trader' && (
                        <Link
                            to="/trader-dashboard"
                            className={`nav-link ${isActive('/trader-dashboard') ? 'active' : ''}`}
                            onClick={handleLinkClick}
                        >
                            📈 Trader Dashboard
                        </Link>
                    )}
                    {user?.role === 'SuperAdmin' && (
                        <Link
                            to="/super-admin"
                            className={`nav-link ${isActive('/super-admin') ? 'active' : ''}`}
                            onClick={handleLinkClick}
                        >
                            🛡️ Super Admin
                        </Link>
                    )}
                </div>

                <div className={`nav-user ${isMenuOpen ? 'open' : ''}`}>
                    <Link to="/profile" className="user-info-link" onClick={handleLinkClick}>
                        <span className="user-info">
                            👤 {user?.name} ({user?.role})
                        </span>
                    </Link>
                    <button className="logout-btn" onClick={logout}>
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
