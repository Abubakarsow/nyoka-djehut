import React, { useState } from 'react';
import axios from 'axios';

interface ForgotPasswordProps {
    onBack: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBack }) => {
    const [step, setStep] = useState<'email' | 'reset'>('email');
    const [email, setEmail] = useState('');
    const [userId, setUserId] = useState('');
    const [resetCode, setResetCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleRequestReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        try {
            const res = await axios.post('http://localhost:5000/api/forgot-password', { email });
            setUserId(res.data.userId);
            setMessage(res.data.message);
            setStep('reset');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to send reset code');
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        try {
            const res = await axios.post('http://localhost:5000/api/reset-password', {
                userId,
                code: resetCode,
                newPassword
            });
            setMessage(res.data.message);
            setTimeout(() => {
                onBack();
            }, 2000);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to reset password');
        }
    };

    return (
        <div className="auth-container">
            <h2>Reset Password</h2>

            {step === 'email' ? (
                <>
                    <p style={{ textAlign: 'center', color: '#666', marginBottom: '1rem' }}>
                        Enter your email address and we'll send you a reset code.
                    </p>
                    {error && <p className="error">{error}</p>}
                    {message && <p className="success">{message}</p>}
                    <form onSubmit={handleRequestReset}>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="action-btn">Send Reset Code</button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <span onClick={onBack} className="link">Back to Login</span>
                    </p>
                </>
            ) : (
                <>
                    <p style={{ textAlign: 'center', color: '#666', marginBottom: '1rem' }}>
                        Check your email for the 6-digit reset code.
                    </p>
                    {error && <p className="error">{error}</p>}
                    {message && <p className="success">{message}</p>}
                    <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                            <label>Reset Code</label>
                            <input
                                type="text"
                                value={resetCode}
                                onChange={(e) => setResetCode(e.target.value)}
                                placeholder="Enter 6-digit code"
                                maxLength={6}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>New Password</label>
                            <div className="password-input-container" style={{ position: 'relative' }}>
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    style={{ width: '100%', paddingRight: '40px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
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
                                >
                                    {showNewPassword ? "👁️" : "🙈"}
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <div className="password-input-container" style={{ position: 'relative' }}>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    style={{ width: '100%', paddingRight: '40px' }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                                >
                                    {showConfirmPassword ? "👁️" : "🙈"}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="action-btn">Reset Password</button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <span onClick={onBack} className="link">Back to Login</span>
                    </p>
                </>
            )}
        </div>
    );
};

export default ForgotPassword;
