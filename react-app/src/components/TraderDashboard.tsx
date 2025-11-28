import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './TraderDashboard.css';
import { Link } from 'react-router-dom';

interface InventoryItem {
    itemId: string;
    userId: string;
    productName: string;
    quantity: number;
    unit: string;
    price: number;
    lowStockThreshold: number;
    createdAt: string;
}

interface Transaction {
    txHash: string;
    buyerId: string;
    sellerId: string;
    productName: string;
    amount: number;
    status: string;
    createdAt: string;
}

const TraderDashboard: React.FC = () => {
    const { user } = useAuth();
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
    const [formData, setFormData] = useState({
        productName: '',
        quantity: '',
        unit: 'kg',
        price: '',
        lowStockThreshold: '10'
    });

    const fetchData = async () => {
        if (!user) return;

        try {
            const [invRes, txRes] = await Promise.all([
                axios.get(`/api/inventory/user/${user.id}`),
                axios.get(`/api/transactions/user/${user.id}`)
            ]);
            setInventory(invRes.data);
            setTransactions(txRes.data);
        } catch (err) {
            console.error('Failed to fetch data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            if (editingItem) {
                await axios.put(`/api/inventory/${editingItem.itemId}`, formData);
                alert('✅ Inventory updated successfully!');
            } else {
                await axios.post('/api/inventory', {
                    userId: user.id,
                    ...formData
                });
                alert('✅ Item added to inventory!');
            }
            setFormData({ productName: '', quantity: '', unit: 'kg', price: '', lowStockThreshold: '10' });
            setShowAddForm(false);
            setEditingItem(null);
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to save item');
        }
    };

    const handleDelete = async (itemId: string) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await axios.delete(`/api/inventory/${itemId}`);
            fetchData();
        } catch (err) {
            console.error('Failed to delete item', err);
        }
    };

    const handleEdit = (item: InventoryItem) => {
        setEditingItem(item);
        setFormData({
            productName: item.productName,
            quantity: item.quantity.toString(),
            unit: item.unit,
            price: item.price.toString(),
            lowStockThreshold: item.lowStockThreshold.toString()
        });
        setShowAddForm(true);
    };

    // Analytics Calculations
    const totalSales = transactions
        .filter(tx => tx.sellerId === user?.id && tx.status === 'COMPLETED')
        .reduce((sum, tx) => sum + tx.amount, 0);

    const pendingOrders = transactions.filter(tx => tx.sellerId === user?.id && tx.status === 'ESCROW_HELD').length;
    const lowStockItems = inventory.filter(item => item.quantity <= item.lowStockThreshold);

    if (loading) return <div className="trader-dashboard">Loading...</div>;

    return (
        <div className="trader-dashboard">
            <div className="dashboard-header">
                <h2>📈 Trader Dashboard</h2>
                <div className="header-actions">
                    <button className="btn-primary" onClick={() => setShowAddForm(true)}>➕ Add Inventory</button>
                </div>
            </div>

            {/* Analytics Cards */}
            <div className="analytics-grid">
                <div className="stat-card">
                    <h3>Total Revenue</h3>
                    <p className="stat-value">SLL {totalSales.toLocaleString()}</p>
                </div>
                <div className="stat-card">
                    <h3>Pending Orders</h3>
                    <p className="stat-value">{pendingOrders}</p>
                </div>
                <div className="stat-card warning">
                    <h3>Low Stock Alerts</h3>
                    <p className="stat-value">{lowStockItems.length}</p>
                </div>
            </div>

            {/* Low Stock Alert Section */}
            {lowStockItems.length > 0 && (
                <div className="alert-section">
                    <h3>⚠️ Low Stock Alerts</h3>
                    <ul>
                        {lowStockItems.map(item => (
                            <li key={item.itemId}>
                                <strong>{item.productName}</strong>: Only {item.quantity} {item.unit} left (Threshold: {item.lowStockThreshold})
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Inventory Table */}
            <div className="inventory-section">
                <h3>📦 Inventory Management</h3>
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price (SLL)</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventory.map(item => (
                            <tr key={item.itemId}>
                                <td>{item.productName}</td>
                                <td>{item.quantity} {item.unit}</td>
                                <td>{item.price.toLocaleString()}</td>
                                <td>
                                    <span className={`status-badge ${item.quantity <= item.lowStockThreshold ? 'low' : 'good'}`}>
                                        {item.quantity <= item.lowStockThreshold ? 'Low Stock' : 'In Stock'}
                                    </span>
                                </td>
                                <td>
                                    <button onClick={() => handleEdit(item)} className="btn-icon">✏️</button>
                                    <button onClick={() => handleDelete(item.itemId)} className="btn-icon delete">🗑️</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {showAddForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingItem ? 'Edit Inventory' : 'Add New Item'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Product Name</label>
                                <input name="productName" value={formData.productName} onChange={handleChange} required />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Quantity</label>
                                    <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Unit</label>
                                    <select name="unit" value={formData.unit} onChange={handleChange}>
                                        <option value="kg">kg</option>
                                        <option value="bags">bags</option>
                                        <option value="tons">tons</option>
                                        <option value="pieces">pieces</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Price (SLL)</label>
                                    <input type="number" name="price" value={formData.price} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label>Low Stock Threshold</label>
                                    <input type="number" name="lowStockThreshold" value={formData.lowStockThreshold} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-actions">
                                <button type="button" onClick={() => { setShowAddForm(false); setEditingItem(null); }} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TraderDashboard;
