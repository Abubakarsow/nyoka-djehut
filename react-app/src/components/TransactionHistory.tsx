import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './TransactionHistory.css';

interface Transaction {
    txHash: string;
    buyerId: string;
    sellerId: string;
    buyerName?: string;
    sellerName?: string;
    productId: string;
    productName?: string;
    amount: number;
    commission: number;
    totalPaid: number;
    status: 'pending' | 'confirmed' | 'disputed' | 'refunded' | 'cancelled';
    createdAt: string;
    confirmedAt?: string;
    disputeReason?: string;
}

const TransactionHistory: React.FC = () => {
    const { user } = useAuth();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [disputeModal, setDisputeModal] = useState<{ show: boolean; txHash: string; reason: string }>({
        show: false,
        txHash: '',
        reason: ''
    });

    const fetchTransactions = async () => {
        if (!user) return;

        try {
            const res = await axios.get(`/api/transactions/user/${user.id}`);
            setTransactions(res.data);
        } catch (err) {
            console.error('Failed to fetch transactions', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [user]);

    const handleConfirmReceipt = async (txHash: string) => {
        if (!window.confirm('Confirm that you have received the goods?')) {
            return;
        }

        try {
            await axios.post(`/api/transactions/${txHash}/confirm`, {
                buyerId: user?.id
            });
            alert('✅ Transaction confirmed! Funds released to seller.');
            fetchTransactions();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to confirm transaction');
        }
    };

    const handleDispute = async () => {
        if (!disputeModal.reason.trim()) {
            alert('Please provide a reason for the dispute');
            return;
        }

        try {
            await axios.post(`/api/transactions/${disputeModal.txHash}/dispute`, {
                buyerId: user?.id,
                reason: disputeModal.reason
            });
            alert('⚠️ Transaction disputed. Admin will review your case.');
            setDisputeModal({ show: false, txHash: '', reason: '' });
            fetchTransactions();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to dispute transaction');
        }
    };

    const handleCancel = async (txHash: string, amount: number, commission: number) => {
        if (!window.confirm(`Cancel this transaction? You will receive a refund of Le ${amount.toLocaleString()} (5% commission of Le ${commission.toLocaleString()} will be kept by the platform).`)) {
            return;
        }

        try {
            await axios.post(`/api/transactions/${txHash}/cancel`, {
                buyerId: user?.id
            });
            alert('✅ Transaction cancelled! Refund will be processed.');
            fetchTransactions();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to cancel transaction');
        }
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            pending: { text: '⏳ Pending', color: '#ff9800' },
            confirmed: { text: '✅ Confirmed', color: '#4caf50' },
            disputed: { text: '⚠️ Disputed', color: '#f44336' },
            refunded: { text: '💰 Refunded', color: '#2196f3' },
            cancelled: { text: '❌ Cancelled', color: '#757575' }
        };
        const badge = badges[status as keyof typeof badges] || { text: status, color: '#999' };
        return <span style={{ color: badge.color, fontWeight: 'bold' }}>{badge.text}</span>;
    };

    const formatCurrency = (amount: number) => {
        return `Le ${amount.toLocaleString()}`;
    };

    if (loading) {
        return <div className="transaction-history"><p>Loading transactions...</p></div>;
    }

    return (
        <div className="transaction-history">
            <h2>📊 Transaction History</h2>
            <p className="subtitle">View and manage your blockchain escrow transactions</p>

            {transactions.length === 0 ? (
                <div className="empty-state">
                    <p>No transactions yet</p>
                    <p style={{ fontSize: '0.9em', color: '#666' }}>Your purchases and sales will appear here</p>
                </div>
            ) : (
                <div className="transactions-list">
                    {transactions.map(tx => {
                        const isBuyer = tx.buyerId === user?.id;
                        const isSeller = tx.sellerId === user?.id;

                        return (
                            <div key={tx.txHash} className="transaction-card">
                                <div className="transaction-header">
                                    <div>
                                        <h3>{tx.productName || `Product #${tx.productId}`}</h3>
                                        <p className="tx-hash">TX: {tx.txHash.substring(0, 20)}...</p>
                                    </div>
                                    <div className="status-badge">
                                        {getStatusBadge(tx.status)}
                                    </div>
                                </div>

                                <div className="transaction-details">
                                    <div className="detail-row">
                                        <span>Role:</span>
                                        <strong>{isBuyer ? '🛒 Buyer' : '💼 Seller'}</strong>
                                    </div>
                                    <div className="detail-row">
                                        <span>{isBuyer ? 'Seller:' : 'Buyer:'}</span>
                                        <span>{isBuyer ? tx.sellerName : tx.buyerName}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span>Amount:</span>
                                        <strong>{formatCurrency(tx.amount)}</strong>
                                    </div>
                                    {isBuyer && (
                                        <>
                                            <div className="detail-row">
                                                <span>Platform Fee (5%):</span>
                                                <span>{formatCurrency(tx.commission)}</span>
                                            </div>
                                            <div className="detail-row">
                                                <span>Total Paid:</span>
                                                <strong style={{ color: '#2e7d32' }}>{formatCurrency(tx.totalPaid)}</strong>
                                            </div>
                                        </>
                                    )}
                                    <div className="detail-row">
                                        <span>Date:</span>
                                        <span>{new Date(tx.createdAt).toLocaleString()}</span>
                                    </div>
                                    {tx.confirmedAt && (
                                        <div className="detail-row">
                                            <span>Confirmed:</span>
                                            <span>{new Date(tx.confirmedAt).toLocaleString()}</span>
                                        </div>
                                    )}
                                    {tx.disputeReason && (
                                        <div className="detail-row dispute-reason">
                                            <span>Dispute Reason:</span>
                                            <span>{tx.disputeReason}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Buyer Actions */}
                                {isBuyer && tx.status === 'pending' && (
                                    <div className="transaction-actions">
                                        <button
                                            className="btn-confirm"
                                            onClick={() => handleConfirmReceipt(tx.txHash)}
                                        >
                                            ✅ Confirm Receipt
                                        </button>
                                        <button
                                            className="btn-cancel"
                                            onClick={() => handleCancel(tx.txHash, tx.amount, tx.commission)}
                                        >
                                            ❌ Cancel
                                        </button>
                                        <button
                                            className="btn-dispute"
                                            onClick={() => setDisputeModal({ show: true, txHash: tx.txHash, reason: '' })}
                                        >
                                            ⚠️ Dispute
                                        </button>
                                    </div>
                                )}

                                {/* Seller Status */}
                                {isSeller && tx.status === 'pending' && (
                                    <div className="seller-notice">
                                        <p>⏳ Waiting for buyer to confirm receipt</p>
                                    </div>
                                )}
                                {isSeller && tx.status === 'confirmed' && (
                                    <div className="seller-notice success">
                                        <p>✅ Funds released! You received {formatCurrency(tx.amount)}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Dispute Modal */}
            {disputeModal.show && (
                <div className="modal-overlay" onClick={() => setDisputeModal({ show: false, txHash: '', reason: '' })}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>⚠️ Dispute Transaction</h3>
                        <p>Please explain the issue with this transaction:</p>
                        <textarea
                            value={disputeModal.reason}
                            onChange={(e) => setDisputeModal({ ...disputeModal, reason: e.target.value })}
                            placeholder="e.g., Product not received, wrong item, damaged goods..."
                            rows={4}
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                            <button
                                onClick={() => setDisputeModal({ show: false, txHash: '', reason: '' })}
                                style={{ flex: 1, padding: '10px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDispute}
                                style={{ flex: 1, padding: '10px', background: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Submit Dispute
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TransactionHistory;
