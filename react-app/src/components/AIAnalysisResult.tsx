import React from 'react';

interface AIAnalysisResultProps {
    result: {
        status: string;
        confidence: number;
        explanation?: string;
        mitigation?: string;
        prevention?: string;
        recommendation: string;
    };
    imageFile: File | null;
    onReset: () => void;
}

const AIAnalysisResult: React.FC<AIAnalysisResultProps> = ({ result, imageFile, onReset }) => {
    const isHealthy = result.status === 'Healthy';
    const statusColor = isHealthy ? '#2e7d32' : '#d32f2f';
    const statusBg = isHealthy ? '#e8f5e9' : '#ffebee';

    // Create object URL for image preview
    const imageUrl = imageFile ? URL.createObjectURL(imageFile) : '';

    return (
        <div className="ai-analysis-dashboard" style={{
            background: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            padding: '20px',
            marginTop: '20px'
        }}>
            <div className="dashboard-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                borderBottom: '1px solid #eee',
                paddingBottom: '10px'
            }}>
                <h3 style={{ margin: 0, color: '#333' }}>Analysis Results</h3>
                <span style={{
                    fontSize: '0.9em',
                    color: '#666',
                    background: '#f5f5f5',
                    padding: '4px 10px',
                    borderRadius: '20px'
                }}>
                    AI Confidence: {(result.confidence * 100).toFixed(0)}%
                </span>
            </div>

            <div className="dashboard-content" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                {/* Left Column: Image */}
                <div className="image-section" style={{ flex: '1 1 300px', textAlign: 'center' }}>
                    {imageUrl && (
                        <div style={{
                            position: 'relative',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            border: `2px solid ${statusColor}`
                        }}>
                            <img
                                src={imageUrl}
                                alt="Analyzed Crop"
                                style={{ width: '100%', height: 'auto', display: 'block' }}
                            />
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: 'rgba(0,0,0,0.6)',
                                color: 'white',
                                padding: '8px',
                                fontSize: '0.9em'
                            }}>
                                Uploaded Image
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Details */}
                <div className="details-section" style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '15px' }}>

                    {/* Status Card */}
                    <div className="status-card" style={{
                        background: statusBg,
                        padding: '15px',
                        borderRadius: '8px',
                        borderLeft: `5px solid ${statusColor}`
                    }}>
                        <h4 style={{ margin: '0 0 5px 0', color: statusColor, textTransform: 'uppercase', fontSize: '0.85em', letterSpacing: '1px' }}>Diagnosis</h4>
                        <div style={{ fontSize: '1.4em', fontWeight: 'bold', color: '#333' }}>{result.status}</div>
                    </div>

                    {/* Explanation */}
                    {result.explanation && (
                        <div className="info-card">
                            <h4 style={{ margin: '0 0 5px 0', color: '#555', fontSize: '0.95em' }}>🔍 Analysis</h4>
                            <p style={{ margin: 0, color: '#444', fontSize: '0.95em' }}>{result.explanation}</p>
                        </div>
                    )}

                    {/* Mitigation */}
                    {result.mitigation && (
                        <div className="info-card" style={{ background: '#fff3e0', padding: '10px', borderRadius: '6px' }}>
                            <h4 style={{ margin: '0 0 5px 0', color: '#e65100', fontSize: '0.95em' }}>🛠️ Treatment Plan</h4>
                            <p style={{ margin: 0, color: '#444', fontSize: '0.95em' }}>{result.mitigation}</p>
                        </div>
                    )}

                    {/* Prevention */}
                    {result.prevention && (
                        <div className="info-card" style={{ background: '#e3f2fd', padding: '10px', borderRadius: '6px' }}>
                            <h4 style={{ margin: '0 0 5px 0', color: '#1565c0', fontSize: '0.95em' }}>🛡️ Prevention</h4>
                            <p style={{ margin: 0, color: '#444', fontSize: '0.95em' }}>{result.prevention}</p>
                        </div>
                    )}

                    {/* Fallback Recommendation if new fields missing */}
                    {!result.mitigation && (
                        <div className="recommendation-card" style={{
                            background: '#f9f9f9',
                            padding: '15px',
                            borderRadius: '8px',
                            border: '1px solid #eee'
                        }}>
                            <h4 style={{ margin: '0 0 10px 0', color: '#555', fontSize: '1em' }}>Recommended Action</h4>
                            <p style={{ margin: 0, lineHeight: '1.5', color: '#444' }}>{result.recommendation}</p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                        <button
                            onClick={onReset}
                            style={{
                                background: '#333',
                                color: 'white',
                                border: 'none',
                                padding: '10px 20px',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '1em',
                                width: '100%',
                                transition: 'background 0.2s'
                            }}
                        >
                            Analyze Another Image
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAnalysisResult;
