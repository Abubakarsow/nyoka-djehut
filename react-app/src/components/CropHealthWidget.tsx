import React, { useState } from 'react';
import axios from 'axios';
import AIAnalysisResult from './AIAnalysisResult';

const CropHealthWidget: React.FC = () => {
    const [status, setStatus] = useState<string>('Ready to analyze');
    const [file, setFile] = useState<File | null>(null);
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai', text: string }[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setStatus('Image selected');
            setResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setStatus('Analyzing...');

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await axios.post('http://localhost:5000/api/analyze', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResult(response.data);
            setStatus('Analysis Complete');
        } catch (error) {
            setStatus('Analysis Failed');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim()) return;

        const newMessage: { sender: 'user' | 'ai', text: string } = { sender: 'user', text: chatInput };
        setChatHistory([...chatHistory, newMessage]);
        setChatInput('');
        setChatLoading(true);

        try {
            const response = await axios.post('http://localhost:5000/api/chat', { message: newMessage.text });
            setChatHistory(prev => [...prev, { sender: 'ai', text: response.data.response }]);
        } catch (error) {
            console.error('Chat error:', error);
            setChatHistory(prev => [...prev, { sender: 'ai', text: 'Sorry, I am having trouble connecting to the farm server.' }]);
        } finally {
            setChatLoading(false);
        }
    };

    return (
        <div className="widget crop-health-widget">
            <h3>AI Crop Doctor</h3>

            <div className="tabs" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <button className="action-btn" style={{ flex: 1 }} onClick={() => setStatus('Ready to analyze')}>Image Analysis</button>
            </div>

            <div className="status-indicator">
                <span className={`dot ${result ? (result.status === 'Healthy' ? 'green' : 'red') : 'green'}`}></span>
                <span className="status-text">{status}</span>
            </div>

            {!result ? (
                <>
                    <p>Upload a photo to analyze crop health.</p>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
                    <button
                        className="action-btn"
                        onClick={handleUpload}
                        disabled={!file || loading}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Crop'}
                    </button>
                </>
            ) : (
                <AIAnalysisResult
                    result={result}
                    imageFile={file}
                    onReset={() => { setFile(null); setResult(null); setStatus('Ready'); }}
                />
            )}

            <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />

            <div className="chat-section">
                <h4>Ask the Crop Doctor</h4>
                <div className="chat-history" style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '10px', padding: '10px', background: '#f9f9f9', borderRadius: '8px' }}>
                    {chatHistory.length === 0 && <p style={{ color: '#888', fontStyle: 'italic' }}>Ask me anything about your crops...</p>}
                    {chatHistory.map((msg, index) => (
                        <div key={index} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', margin: '5px 0' }}>
                            <span style={{
                                display: 'inline-block',
                                padding: '8px 12px',
                                borderRadius: '15px',
                                background: msg.sender === 'user' ? '#2e7d32' : '#e0e0e0',
                                color: msg.sender === 'user' ? 'white' : 'black',
                                maxWidth: '80%'
                            }}>
                                {msg.text}
                            </span>
                        </div>
                    ))}
                    {chatLoading && <p style={{ fontSize: '0.8em', color: '#666' }}>Doctor is typing...</p>}
                </div>
                <div className="chat-input-area" style={{ display: 'flex', gap: '5px' }}>
                    <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type your question..."
                        style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <button onClick={handleSendMessage} disabled={chatLoading} className="action-btn" style={{ width: 'auto' }}>Send</button>
                </div>
            </div>
        </div>
    );
};

export default CropHealthWidget;
