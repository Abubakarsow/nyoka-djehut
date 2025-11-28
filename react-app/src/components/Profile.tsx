import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface ProfileFormData {
    name: string;
    email: string;
    phone: string;
    location: string;
    farmSize: string;
    crops: string;
    bio: string;
}

const Profile: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [profilePicture, setProfilePicture] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState<ProfileFormData>({
        name: user?.name || '',
        email: user?.email || '',
        phone: '',
        location: '',
        farmSize: '',
        crops: '',
        bio: ''
    });

    const [errors, setErrors] = useState<Partial<ProfileFormData>>({});

    // Change Password State
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    const handleProfilePictureClick = () => {
        if (isEditing && fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePicture(reader.result as string);
            };
            reader.readAsDataURL(file);

            console.log('Profile picture selected:', file.name);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name as keyof ProfileFormData]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<ProfileFormData> = {};

        if (!formData.name.trim()) newErrors.name = 'Name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Invalid email format';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        console.log('Profile data to update:', formData, 'Profile picture:', profilePicture);

        alert('Profile updated successfully!');
        setIsEditing(false);
    };

    const handleCancel = () => {
        setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: '',
            location: '',
            farmSize: '',
            crops: '',
            bio: ''
        });
        setProfilePicture(null);
        setErrors({});
        setIsEditing(false);
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
        setPasswordError('');
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }

        try {
            await axios.post('/api/change-password', {
                userId: user?.id,
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            setPasswordSuccess('Password changed successfully!');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

            setTimeout(() => {
                setShowChangePassword(false);
                setPasswordSuccess('');
            }, 2000);
        } catch (err: any) {
            setPasswordError(err.response?.data?.error || 'Failed to change password');
        }
    };

    return (
        <div className="profile-page">
            <div className="page-header">
                <div className="header-content">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        ← Back
                    </button>
                    <h1>👤 My Profile</h1>
                    <p className="page-subtitle">Manage your account information</p>
                </div>
                {!isEditing && (
                    <button className="btn-primary" onClick={() => setIsEditing(true)}>
                        ✏️ Edit Profile
                    </button>
                )}
            </div>

            <div className="profile-container">
                <div className="profile-header-card">
                    <div className="profile-avatar">
                        <div
                            className={`avatar-circle ${isEditing ? 'editable' : ''}`}
                            onClick={handleProfilePictureClick}
                        >
                            {profilePicture ? (
                                <img src={profilePicture} alt="Profile" className="avatar-image" />
                            ) : (
                                formData.name.charAt(0).toUpperCase()
                            )}
                            {isEditing && (
                                <div className="avatar-overlay">
                                    <span className="camera-icon">📷</span>
                                </div>
                            )}
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                    </div>
                    <div className="profile-header-info">
                        <h2>{formData.name}</h2>
                        <p className="role-badge">{user?.role}</p>
                        <p className="email">{formData.email}</p>
                    </div>
                </div>

                <form className="profile-form" onSubmit={handleSubmit}>
                    <div className="form-section">
                        <h3>📋 Personal Information</h3>
                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="name">Full Name *</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className={errors.name ? 'error' : ''}
                                />
                                {errors.name && <span className="error-message">{errors.name}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Email Address *</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    className={errors.email ? 'error' : ''}
                                />
                                {errors.email && <span className="error-message">{errors.email}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="+232 XX XXX XXXX"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Location</label>
                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="e.g., Freetown"
                                />
                            </div>
                        </div>
                    </div>

                    {user?.role === 'Farmer' && (
                        <div className="form-section">
                            <h3>🌾 Farm Information</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label htmlFor="farmSize">Farm Size</label>
                                    <input
                                        type="text"
                                        id="farmSize"
                                        name="farmSize"
                                        value={formData.farmSize}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        placeholder="e.g., 5 hectares"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="crops">Main Crops</label>
                                    <input
                                        type="text"
                                        id="crops"
                                        name="crops"
                                        value={formData.crops}
                                        onChange={handleChange}
                                        disabled={!isEditing}
                                        placeholder="e.g., Rice, Cassava, Vegetables"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="form-section">
                        <h3>📝 About</h3>
                        <div className="form-group full-width">
                            <label htmlFor="bio">Bio</label>
                            <textarea
                                id="bio"
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                disabled={!isEditing}
                                rows={4}
                                placeholder="Tell us about yourself and your farming experience..."
                            />
                        </div>
                    </div>

                    {isEditing && (
                        <div className="form-section">
                            <h3>🔒 Change Password</h3>
                            {!showChangePassword ? (
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => setShowChangePassword(true)}
                                    style={{ marginTop: '10px' }}
                                >
                                    Change Password
                                </button>
                            ) : (
                                <div style={{ marginTop: '15px' }}>
                                    {passwordSuccess && (
                                        <div style={{ padding: '10px', background: '#e8f5e9', color: 'green', borderRadius: '4px', marginBottom: '10px' }}>
                                            {passwordSuccess}
                                        </div>
                                    )}
                                    {passwordError && (
                                        <div style={{ padding: '10px', background: '#ffebee', color: '#d32f2f', borderRadius: '4px', marginBottom: '10px' }}>
                                            {passwordError}
                                        </div>
                                    )}
                                    <form onSubmit={handleChangePassword}>
                                        <div className="form-group">
                                            <label htmlFor="currentPassword">Current Password</label>
                                            <input
                                                type="password"
                                                id="currentPassword"
                                                name="currentPassword"
                                                value={passwordData.currentPassword}
                                                onChange={handlePasswordChange}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="newPassword">New Password</label>
                                            <input
                                                type="password"
                                                id="newPassword"
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label htmlFor="confirmPassword">Confirm New Password</label>
                                            <input
                                                type="password"
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                                required
                                            />
                                        </div>
                                        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                            <button type="button" className="btn-secondary" onClick={() => {
                                                setShowChangePassword(false);
                                                setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                                setPasswordError('');
                                            }}>
                                                Cancel
                                            </button>
                                            <button type="submit" className="btn-primary">
                                                Update Password
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    )}

                    {isEditing && (
                        <div className="form-actions">
                            <button type="button" className="btn-secondary" onClick={handleCancel}>
                                Cancel
                            </button>
                            <button type="submit" className="btn-primary">
                                💾 Save Changes
                            </button>
                        </div>
                    )}
                </form>

                <div className="profile-stats">
                    <h3>📊 Account Statistics</h3>
                    <div className="stats-grid">
                        <div className="stat-item">
                            <span className="stat-icon">📦</span>
                            <div>
                                <p className="stat-number">0</p>
                                <p className="stat-label">Products Listed</p>
                            </div>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">🤝</span>
                            <div>
                                <p className="stat-number">0</p>
                                <p className="stat-label">Transactions</p>
                            </div>
                        </div>
                        <div className="stat-item">
                            <span className="stat-icon">⭐</span>
                            <div>
                                <p className="stat-number">5.0</p>
                                <p className="stat-label">Rating</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
