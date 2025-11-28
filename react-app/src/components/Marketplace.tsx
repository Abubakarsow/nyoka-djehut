import React from 'react';
import MarketWidget from './MarketWidget';

const Marketplace: React.FC = () => {
    return (
        <div className="marketplace-page">
            <div className="page-header">
                <h1>🛒 Marketplace</h1>
                <p className="page-subtitle">Browse and purchase fresh produce from local farmers and traders</p>
            </div>

            <div className="marketplace-content">
                <MarketWidget />
            </div>
        </div>
    );
};

export default Marketplace;
