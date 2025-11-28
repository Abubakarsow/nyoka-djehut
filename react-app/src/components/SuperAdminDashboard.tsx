import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

interface UserRecord {
    id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    isVerified: boolean;
    createdAt: string;
    isPrimarySuperAdmin?: boolean;
}

const SuperAdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [editForm, setEditForm] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        password: ''
    });

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/users');
            setUsers(res.data);
        } catch (err) {
            console.error('Failed to fetch users', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (userId: string, userName: string) => {
        if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
            return;
        }

        try {
            await axios.delete(`/api/users/${userId}`);
            alert('User deleted successfully');
            fetchUsers(); // Refresh the list
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to delete user');
        }
    };

    const handleEdit = (userToEdit: UserRecord) => {
        setEditingUser(userToEdit);
        setEditForm({
            name: userToEdit.name,
            email: userToEdit.email,
            phone: userToEdit.phone || '',
            role: userToEdit.role,
            password: '' // Don't pre-fill password
        });
    };

    const handleSaveEdit = async () => {
        if (!editingUser) return;

        try {
            const updates: any = {
                name: editForm.name,
                email: editForm.email,
                phone: editForm.phone,
                role: editForm.role
            };

            // Only include password if it's been changed
            if (editForm.password) {
                updates.password = editForm.password;
            }

            await axios.put(`/api/users/${editingUser.id}`, updates);
            alert('User updated successfully');
            setEditingUser(null);
            fetchUsers(); // Refresh the list
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to update user');
        }
    };

    const handleVerifyUser = async (userId: string, userName: string) => {
        if (!window.confirm(`Manually verify email for user "${userName}"?`)) {
            return;
        }

        try {
            await axios.post('/api/admin/verify-user', { userId });
            alert('✅ User verified successfully! Wallet created.');
            fetchUsers(); // Refresh the list
        } catch (err: any) {
            alert(err.response?.data?.error || 'Failed to verify user');
        }
    };

    if (!user) return null;

    return (
        <div className="super-admin-dashboard">
            <h2>Super Admin Dashboard</h2>
            <p>Welcome, {user.name} (ID: {user.id})</p>

            {loading ? (
                <p>Loading users...</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Phone</th>
                            <th>Verified</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td>
                                <td>{u.name}</td>
                                <td>{u.email}</td>
                                <td>{u.role}</td>
                                <td>{u.phone ?? '-'}</td>
                                <td>{u.isVerified ? 'Yes' : 'No'}</td>
                                <td>
                                    {u.role !== 'SuperAdmin' && (
                                        <>
                                            {!u.isVerified && (
                                                <button
                                                    onClick={() => handleVerifyUser(u.id, u.name)}
                                                    style={{ marginRight: '5px', padding: '5px 10px', background: '#ff9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                                >
                                                    ✅ Verify Email
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleEdit(u)}
                                                style={{ marginRight: '5px', padding: '5px 10px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(u.id, u.name)}
                                                style={{ padding: '5px 10px', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                🗑️ Delete
                                            </button>
                                        </>
                                    )}
                                    {u.role === 'SuperAdmin' && (
                                        <span style={{ color: '#888', fontSize: '0.9em' }}>Protected</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: 'white',
                        padding: '30px',
                        borderRadius: '8px',
                        maxWidth: '500px',
                        width: '90%'
                    }}>
                        <h3>Edit User: {editingUser.name}</h3>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>Name</label>
                            <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>Email</label>
                            <input
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>Phone</label>
                            <input
                                type="tel"
                                value={editForm.phone}
                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>Role</label>
                            <select
                                value={editForm.role}
                                onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            >
                                <option value="Farmer">Farmer</option>
                                <option value="Trader">Trader</option>
                            </select>
                        </div>
                        <div style={{ marginBottom: '15px' }}>
                            <label style={{ display: 'block', marginBottom: '5px' }}>New Password (leave blank to keep current)</label>
                            <input
                                type="password"
                                value={editForm.password}
                                onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                placeholder="Enter new password or leave blank"
                                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => setEditingUser(null)}
                                style={{ padding: '10px 20px', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveEdit}
                                style={{ padding: '10px 20px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                            >
                                💾 Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
