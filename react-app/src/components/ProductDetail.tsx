import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface Product {
    id: number;
    name: string;
    price: number;
    unit: string;
    seller: string;
    sellerId?: string;
    sellerType: 'Farmer' | 'Trader';
    image: string;
    location: string;
    stock: string;
    description?: string;
    category?: string;
}

interface PaymentFormData {
    quantity: number;
    buyerPhone: string;
}

type PaymentFormErrors = {
    [K in keyof PaymentFormData]?: string;
};

const ProductDetail: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    // Platform commission settings
    const PLATFORM_COMMISSION_RATE = 0.05; // 5%
    const PLATFORM_ORANGE_MONEY = '+23279056738';

    // Get product data from navigation state
    const product = location.state?.product as Product;

    const [formData, setFormData] = useState<PaymentFormData>({
        quantity: 1,
        buyerPhone: ''
    });

    const [errors, setErrors] = useState<PaymentFormErrors>({});
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // If no product data, redirect back
    if (!product) {
        navigate('/marketplace');
        return null;
    }

    // Calculate payment breakdown
    const subtotal = product.price * formData.quantity;
    const platformFee = subtotal * PLATFORM_COMMISSION_RATE;
    const sellerAmount = subtotal - platformFee;
    const totalAmount = subtotal;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) || 1 : value
        }));
        if (errors[name as keyof PaymentFormData]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: PaymentFormErrors = {};

        if (formData.quantity < 1) {
            newErrors.quantity = 'Quantity must be at least 1';
        }

        if (!formData.buyerPhone.trim()) {
            newErrors.buyerPhone = 'Phone number is required';
        } else if (!/^\+?[0-9]{10,15}$/.test(formData.buyerPhone.replace(/\s/g, ''))) {
            newErrors.buyerPhone = 'Invalid phone number format';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        if (!user) {
            alert('Please log in to make a purchase');
            return;
        }

        setIsProcessing(true);

        try {
            // Create escrow transaction
            const response = await axios.post('http://localhost:5000/api/transactions/create', {
                buyerId: user.id,
                sellerId: product.sellerId || product.seller, // Use sellerId if available, fallback to seller name
                productId: product.id.toString(),
                productName: product.name,
                amount: subtotal
            });

            const data = response.data;

            alert(
                `✅ Escrow Transaction Created!\n\n` +
                `Transaction Hash: ${data.transaction.txHash.substring(0, 20)}...\n\n` +
                `Product: ${product.name}\n` +
                `Quantity: ${formData.quantity} ${product.unit}\n` +
                `Amount: Le ${data.transaction.amount.toLocaleString()}\n` +
                `Platform Fee (5%): Le ${data.transaction.commission.toLocaleString()}\n` +
                `Total Paid: Le ${data.transaction.totalPaid.toLocaleString()}\n\n` +
                `Status: ${data.transaction.status}\n\n` +
                `Your funds are held in escrow until you confirm receipt of goods.\n` +
                `Go to Transactions page to manage this purchase.`
            );

            setFormData({ quantity: 1, buyerPhone: '' });
            setShowPaymentForm(false);

            // Redirect to transactions page
            setTimeout(() => {
                navigate('/transactions');
            }, 2000);

        } catch (error: any) {
            console.error('Payment error:', error);
            const errorMessage = error.response?.data?.error || 'Failed to process payment. Please try again.';
            alert(`❌ Payment Failed\n\n${errorMessage}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="product-detail-page">
            <div className="page-header">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    ← Back to Marketplace
                </button>
                <h1>Product Details</h1>
            </div>

            <div className="product-detail-container">
                {/* Product Image and Info */}
                <div className="product-main">
                    <div className="product-image-section">
                        <img
                            src={product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`}
                            alt={product.name}
                            className="product-detail-image"
                        />
                        <span className={`stock-badge ${product.stock.toLowerCase().replace(' ', '-')}`}>
                            {product.stock}
                        </span>
                    </div>

                    <div className="product-info-section">
                        <h2>{product.name}</h2>
                        <div className="price-tag">
                            <span className="currency">Le</span>
                            <span className="amount">{product.price}</span>
                            <span className="unit">/{product.unit}</span>
                        </div>

                        {product.category && (
                            <div className="product-meta">
                                <span className="meta-label">Category:</span>
                                <span className="meta-value">{product.category}</span>
                            </div>
                        )}

                        <div className="product-meta">
                            <span className="meta-label">📍 Location:</span>
                            <span className="meta-value">{product.location}</span>
                        </div>

                        {product.description && (
                            <div className="product-description">
                                <h3>Description</h3>
                                <p>{product.description}</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Payment Card */}
                <div className="seller-contact-card">
                    <h3>💰 Purchase Product</h3>

                    <div className="seller-info">
                        <div className="seller-avatar">
                            {product.seller.charAt(0).toUpperCase()}
                        </div>
                        <div className="seller-details">
                            <h4>{product.seller}</h4>
                            <span className={`seller-badge ${product.sellerType.toLowerCase()}`}>
                                {product.sellerType}
                            </span>
                            <p className="seller-location">📍 {product.location}</p>
                        </div>
                    </div>

                    <div className="seller-stats">
                        <div className="stat">
                            <span className="stat-icon">⭐</span>
                            <span className="stat-value">4.8</span>
                            <span className="stat-label">Rating</span>
                        </div>
                        <div className="stat">
                            <span className="stat-icon">📦</span>
                            <span className="stat-value">24</span>
                            <span className="stat-label">Products</span>
                        </div>
                        <div className="stat">
                            <span className="stat-icon">✅</span>
                            <span className="stat-value">156</span>
                            <span className="stat-label">Sales</span>
                        </div>
                    </div>

                    <div className="contact-actions">
                        <button
                            className="btn-primary contact-btn orange-money-btn"
                            onClick={() => setShowPaymentForm(!showPaymentForm)}
                            disabled={isProcessing}
                        >
                            🔒 Buy with Escrow Protection
                        </button>
                    </div>

                    {/* Payment Form */}
                    {showPaymentForm && (
                        <form className="contact-form payment-form" onSubmit={handlePayment}>
                            <h4>Complete Purchase</h4>

                            <div className="form-group">
                                <label htmlFor="quantity">Quantity *</label>
                                <input
                                    type="number"
                                    id="quantity"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    min="1"
                                    className={errors.quantity ? 'error' : ''}
                                    disabled={isProcessing}
                                />
                                {errors.quantity && <span className="error-message">{errors.quantity}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="buyerPhone">Your Phone Number *</label>
                                <input
                                    type="tel"
                                    id="buyerPhone"
                                    name="buyerPhone"
                                    value={formData.buyerPhone}
                                    onChange={handleChange}
                                    placeholder="+232 XX XXX XXXX"
                                    className={errors.buyerPhone ? 'error' : ''}
                                    disabled={isProcessing}
                                />
                                {errors.buyerPhone && <span className="error-message">{errors.buyerPhone}</span>}
                            </div>

                            {/* Payment Breakdown */}
                            <div className="payment-breakdown">
                                <h5>Payment Summary</h5>
                                <div className="breakdown-item">
                                    <span>Subtotal ({formData.quantity} {product.unit})</span>
                                    <span>Le {subtotal.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-item platform-fee">
                                    <span>Platform Fee (5%)</span>
                                    <span>Le {platformFee.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-item seller-amount">
                                    <span>Seller Receives</span>
                                    <span>Le {sellerAmount.toFixed(2)}</span>
                                </div>
                                <div className="breakdown-item total">
                                    <span>Total Amount</span>
                                    <span>Le {totalAmount.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="payment-info">
                                <p className="info-text">
                                    🔒 <strong>Escrow Protection:</strong> Your payment is held securely until you confirm receipt of goods.
                                    You can cancel and get a refund (minus 5% fee) or dispute if there are issues.
                                </p>
                                <p className="info-text">
                                    💰 A 5% platform fee supports marketplace operations and escrow security.
                                </p>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => setShowPaymentForm(false)}
                                    disabled={isProcessing}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={isProcessing}
                                >
                                    {isProcessing ? '⏳ Processing...' : '🔒 Confirm Purchase'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
