import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface LoginProps {
    onSwitchToSignup: () => void;
    onSwitchToForgot: () => void;
}

const Login: React.FC<LoginProps> = ({ onSwitchToSignup, onSwitchToForgot }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/login', { email, password });
            login(res.data.user);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <div className="auth-container">
            <h2>Login</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <div className="password-input-container" style={{ position: 'relative' }}>
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: '100%', paddingRight: '40px' }}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={{
                                position: 'absolute',
                                right: '5px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '1.2rem',
                                padding: '0 5px',
                                color: '#666'
                            }}
                            title={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? "👁️" : "🙈"}
                        </button>
                    </div>
                </div>
                <button type="submit" className="action-btn">Login</button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                <span onClick={onSwitchToForgot} className="link">Forgot Password?</span>
            </p>
            <p>Don't have an account? <span onClick={onSwitchToSignup} className="link">Sign Up</span></p>
        </div>
    );
};

export default Login;
