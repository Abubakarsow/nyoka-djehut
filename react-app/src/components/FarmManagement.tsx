import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './FarmManagement.css';

interface Farm {
    farmId: string;
    userId: string;
    farmName: string;
    location: string;
    size: number;
    sizeUnit: string;
    soilType: string;
    description?: string;
    createdAt: string;
    updatedAt?: string;
    crops: any[];
}

const FarmManagement: React.FC = () => {
    const { user } = useAuth();
    const [farms, setFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
    const [formData, setFormData] = useState({
        farmName: '',
        location: '',
        size: '',
        sizeUnit: 'acres',
        soilType: '',
        description: ''
    });

    const fetchFarms = async () => {
        if (!user) return;

        try {
            const res = await axios.get(`http://localhost:5000/api/farms/user/${user.id}`);
            setFarms(res.data);
        } catch (err) {
            console.error('Failed to fetch farms', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFarms();
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) return;

        try {
            if (editingFarm) {
                // Update existing farm
                await axios.put(`http://localhost:5000/api/farms/${editingFarm.farmId}`, formData);
                alert('✅ Farm updated successfully!');
            } else {
                // Create new farm
                await axios.post('http://localhost:5000/api/farms', {
                    userId: user.id,
                    ...formData,
                    size: parseFloat(formData.size)
                });
                alert('✅ Farm created successfully!');
            }

            setFormData({
                farmName: '',
                location: '',
                size: '',
                sizeUnit: 'acres',
                soilType: '',
                description: ''
            });
            setShowAddForm(false);
            setEditingFarm(null);
            fetchFarms();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to save farm');
        }
    };

    const handleEdit = (farm: Farm) => {
        setEditingFarm(farm);
        setFormData({
            farmName: farm.farmName,
            location: farm.location,
            size: farm.size.toString(),
            sizeUnit: farm.sizeUnit,
            soilType: farm.soilType,
            description: farm.description || ''
        });
        setShowAddForm(true);
    };

    const handleDelete = async (farmId: string, farmName: string) => {
        if (!window.confirm(`Are you sure you want to delete "${farmName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await axios.delete(`http://localhost:5000/api/farms/${farmId}`);
            alert('✅ Farm deleted successfully!');
            fetchFarms();
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to delete farm');
        }
    };

    const handleCancel = () => {
        setShowAddForm(false);
        setEditingFarm(null);
        setFormData({
            farmName: '',
            location: '',
            size: '',
            sizeUnit: 'acres',
            soilType: '',
            description: ''
        });
    };

    if (loading) {
        return <div className="farm-management"><p>Loading farms...</p></div>;
    }

    return (
        <div className="farm-management">
            <div className="page-header">
                <h2>🏡 My Farms</h2>
                <button className="btn-add-farm" onClick={() => setShowAddForm(true)}>
                    ➕ Add New Farm
                </button>
            </div>

            {farms.length === 0 && !showAddForm ? (
                <div className="empty-state">
                    <h3>No Farms Yet</h3>
                    <p>Start by adding your first farm to track crops, harvests, and more!</p>
                    <button className="btn-primary" onClick={() => setShowAddForm(true)}>
                        🌾 Add Your First Farm
                    </button>
                </div>
            ) : (
                <div className="farms-grid">
                    {farms.map(farm => (
                        <div key={farm.farmId} className="farm-card">
                            <div className="farm-header">
                                <h3>{farm.farmName}</h3>
                                <div className="farm-actions">
                                    <button className="btn-edit" onClick={() => handleEdit(farm)}>✏️</button>
                                    <button className="btn-delete" onClick={() => handleDelete(farm.farmId, farm.farmName)}>🗑️</button>
                                </div>
                            </div>
                            <div className="farm-details">
                                <div className="detail-item">
                                    <span className="label">📍 Location:</span>
                                    <span>{farm.location}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="label">📏 Size:</span>
                                    <span>{farm.size} {farm.sizeUnit}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="label">🌱 Soil Type:</span>
                                    <span>{farm.soilType}</span>
                                </div>
                                {farm.description && (
                                    <div className="detail-item description">
                                        <span className="label">📝 Description:</span>
                                        <p>{farm.description}</p>
                                    </div>
                                )}
                                <div className="detail-item">
                                    <span className="label">📅 Created:</span>
                                    <span>{new Date(farm.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Farm Modal */}
            {showAddForm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingFarm ? '✏️ Edit Farm' : '➕ Add New Farm'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="farmName">Farm Name *</label>
                                <input
                                    type="text"
                                    id="farmName"
                                    name="farmName"
                                    value={formData.farmName}
                                    onChange={handleChange}
                                    placeholder="e.g., Green Valley Farm"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Location *</label>
                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g., Freetown, Western Area"
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label htmlFor="size">Farm Size *</label>
                                    <input
                                        type="number"
                                        id="size"
                                        name="size"
                                        value={formData.size}
                                        onChange={handleChange}
                                        placeholder="e.g., 5"
                                        step="0.1"
                                        min="0"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="sizeUnit">Unit</label>
                                    <select
                                        id="sizeUnit"
                                        name="sizeUnit"
                                        value={formData.sizeUnit}
                                        onChange={handleChange}
                                    >
                                        <option value="acres">Acres</option>
                                        <option value="hectares">Hectares</option>
                                        <option value="sq meters">Square Meters</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="soilType">Soil Type *</label>
                                <select
                                    id="soilType"
                                    name="soilType"
                                    value={formData.soilType}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select soil type</option>
                                    <option value="Clay">Clay</option>
                                    <option value="Sandy">Sandy</option>
                                    <option value="Loamy">Loamy</option>
                                    <option value="Silty">Silty</option>
                                    <option value="Peaty">Peaty</option>
                                    <option value="Chalky">Chalky</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="description">Description (Optional)</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Additional notes about your farm..."
                                    rows={3}
                                />
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn-secondary" onClick={handleCancel}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    {editingFarm ? '💾 Update Farm' : '➕ Add Farm'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FarmManagement;
