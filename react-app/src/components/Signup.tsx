import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [step, setStep] = useState<'signup' | 'verify'>('signup');
    const [userId, setUserId] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Farmer' as 'Farmer' | 'Trader',
        verificationCode: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const res = await axios.post('/api/signup', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role
            });

            setUserId(res.data.userId);
            setStep('verify');
            alert('Signup successful! Check your email for the 6-digit verification code. If email fails, check the backend console.');
        } catch (err: any) {
            alert(err.response?.data?.error || 'Signup failed');
        }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const res = await axios.post('/api/verify', {
                userId,
                code: formData.verificationCode
            });

            alert('Account verified successfully!');
            login(res.data.user);
            navigate('/');
        } catch (err: any) {
            alert(err.response?.data?.error || 'Verification failed');
        }
    };

    return (
        <div className="auth-container">
            {step === 'signup' ? (
                <>
                    <h2>Create Account</h2>
                    <form onSubmit={handleSignup} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="role">I am a</label>
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                required
                            >
                                <option value="Farmer">Farmer</option>
                                <option value="Trader">Trader</option>
                            </select>
                        </div>

                        <button type="submit" className="action-btn">Sign Up</button>
                    </form>

                    <p className="auth-switch">
                        Already have an account? <Link to="/login">Login</Link>
                    </p>
                </>
            ) : (
                <>
                    <h2>Verify Your Email</h2>
                    <p style={{ marginBottom: '20px', color: '#666' }}>
                        Enter the 6-digit code sent to <strong>{formData.email}</strong>
                    </p>
                    <form onSubmit={handleVerify} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="verificationCode">Verification Code</label>
                            <input
                                type="text"
                                id="verificationCode"
                                name="verificationCode"
                                value={formData.verificationCode}
                                onChange={handleChange}
                                placeholder="Enter 6-digit code"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                required
                                style={{
                                    fontSize: '24px',
                                    letterSpacing: '5px',
                                    textAlign: 'center'
                                }}
                            />
                        </div>

                        <button type="submit" className="action-btn">Verify Account</button>
                    </form>

                    <p className="auth-switch">
                        <a href="#" onClick={() => setStep('signup')}>← Back to Signup</a>
                    </p>
                </>
            )}
        </div>
    );
};

export default Signup;
