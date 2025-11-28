import React from 'react';
import WeatherWidget from './WeatherWidget';
import MarketWidget from './MarketWidget';
import CropHealthWidget from './CropHealthWidget';
import { useAuth } from '../context/AuthContext';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const today = new Date().toLocaleDateString('en-KE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // Get greeting based on time of day
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <div className="dashboard">
            {/* Hero Section */}
            <div className="dashboard-hero">
                <div className="hero-content">
                    <h1 className="hero-greeting">{getGreeting()}, {user?.name}! 👋</h1>
                    <p className="hero-subtitle">Welcome to your {user?.role} Dashboard</p>
                    <p className="hero-date">📅 {today}</p>
                </div>
                <div className="hero-stats">
                    <div className="stat-card">
                        <span className="stat-icon">🌾</span>
                        <div>
                            <p className="stat-value">Active</p>
                            <p className="stat-label">Farm Status</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <span className="stat-icon">📊</span>
                        <div>
                            <p className="stat-value">3</p>
                            <p className="stat-label">Monitored Crops</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Widgets Section */}
            <div className="dashboard-section">
                <h2 className="section-title">📍 Quick Overview</h2>
                <div className="dashboard-grid">
                    <WeatherWidget />
                    <MarketWidget />
                    <CropHealthWidget />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
