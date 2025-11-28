import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const VerifyEmail: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [message, setMessage] = useState('Verifying your account...');

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setStatus('error');
            setMessage('Invalid verification link. No token provided.');
            return;
        }

        const verifyAccount = async () => {
            try {
                const res = await axios.post('/api/verify', { token });
                setStatus('success');
                setMessage('Account verified successfully! Logging you in...');

                // Auto-login the user
                login(res.data.user);

                // Redirect to dashboard after 2 seconds
                setTimeout(() => {
                    navigate('/');
                }, 2000);
            } catch (err: any) {
                setStatus('error');
                setMessage(err.response?.data?.error || 'Verification failed. The link may be invalid or expired.');
            }
        };

        verifyAccount();
    }, [searchParams, login, navigate]);

    return (
        <div className="auth-container" style={{ maxWidth: '500px', margin: '100px auto', textAlign: 'center' }}>
            <h2>Email Verification</h2>

            {status === 'verifying' && (
                <div>
                    <p>{message}</p>
                    <div style={{ margin: '20px 0' }}>
                        <div className="spinner" style={{
                            border: '4px solid #f3f3f3',
                            borderTop: '4px solid #2e7d32',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            animation: 'spin 1s linear infinite',
                            margin: '0 auto'
                        }}></div>
                    </div>
                </div>
            )}

            {status === 'success' && (
                <div style={{ color: 'green', padding: '20px', background: '#e8f5e9', borderRadius: '8px' }}>
                    <h3>✓ {message}</h3>
                </div>
            )}

            {status === 'error' && (
                <div>
                    <div style={{ color: '#d32f2f', padding: '20px', background: '#ffebee', borderRadius: '8px', marginBottom: '20px' }}>
                        <h3>✗ {message}</h3>
                    </div>
                    <button className="action-btn" onClick={() => navigate('/')}>
                        Go to Login
                    </button>
                </div>
            )}
        </div>
    );
};

export default VerifyEmail;
