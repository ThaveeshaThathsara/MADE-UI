import React, { useState, useEffect } from 'react';
import { getMostRecentOceanScore, calculateRetention, calculateConfidence } from '../Services/api';

const OceanWidget = () => {
    const [oceanData, setOceanData] = useState(null);
    const [retention, setRetention] = useState("---");
    const [confidence, setConfidence] = useState({ score: 0, label: '...' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchOceanData = async () => {
        try {
            setError(null);
            console.log(' [OceanWidget] Fetching OCEAN data...');
            const data = await getMostRecentOceanScore();

            if (data) {
                console.log('[OceanWidget] Data received:', data);
                setOceanData(data);
                if (data.retention !== undefined) {
                    setRetention(data.retention.toFixed(4));
                }
            } else {
                console.warn(' [OceanWidget] No data available');
                setError('No personality data available');
            }
        } catch (err) {
            console.error(' [OceanWidget] Error:', err);
            setError('Failed to load personality data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOceanData();
    }, []);


    useEffect(() => {
        if (!oceanData || !oceanData.saved_at) return;

        const interval = setInterval(() => {
            const created = new Date(oceanData.saved_at);
            const now = new Date();
            const elapsedSeconds = (now - created) / 1000;

        
            const gameDays = elapsedSeconds / 60;

            const finalRetention = Math.max(0.3, currentRet);
            setRetention((finalRetention * 100).toFixed(2) + "%");

            const conf = calculateConfidence(finalRetention);
            setConfidence(conf);

            if (finalRetention <= 0.3) {
                clearInterval(interval);
            }
        }, 100);

        return () => clearInterval(interval);
    }, [oceanData]);

    if (loading) {
        return <div style={{ color: '#fff', padding: '20px' }}>Loading OCEAN data...</div>;
    }

    if (error) {
        return (
            <div style={{ color: '#ff6b6b', padding: '20px' }}>
                 {error}
                <br />
                <button
                    onClick={() => {
                        setLoading(true);
                        fetchOceanData();
                    }}
                    style={{
                        marginTop: '10px',
                        background: '#00ff9d',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        color: '#000',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    🔄 Retry
                </button>
            </div>
        );
    }

    if (!oceanData) {
        return <div style={{ color: '#fff', padding: '20px' }}>No personality data found.</div>;
    }

    const scores = oceanData.ocean_normalized;


    const pFactor = oceanData?.p_factor || 0.0;

    const ProgressBar = ({ label, value, color }) => (
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{
                width: '20px',
                color: '#fff',
                fontFamily: 'monospace',
                fontSize: '1rem',
                fontWeight: 'bold'
            }}>{label}</span>

            <div style={{
                flex: 1,
                height: '8px',
                backgroundColor: '#1a1a1a',
                margin: '0 15px',
                borderRadius: '4px',
                position: 'relative'
            }}>
                <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    width: `${value * 100}%`,
                    backgroundColor: color,
                    borderRadius: '4px',
                    boxShadow: `0 0 10px ${color}`
                }} />
            </div>

            <span style={{
                width: '40px',
                color: color,
                fontFamily: 'monospace',
                textAlign: 'right',
                fontWeight: 'bold'
            }}>{value.toFixed(2)}</span>
        </div>
    );

    return (
        <div style={{
            background: '#0a0a0a',
            border: '1px solid #333',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '350px',
            color: '#fff',
            fontFamily: 'sans-serif'
        }}>
            {/* Avatar Section */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginBottom: '30px'
            }}>
                <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '12px',
                    border: '2px solid #00ff9d',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '10px',
                    background: '#111',
                    boxShadow: '0 0 15px rgba(0, 255, 157, 0.3)'
                }}>
                    {/* Placeholder Avatar Icon */}
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="#6a0dad">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                </div>

                <h2 style={{
                    margin: '5px 0',
                    color: '#00ff9d',
                    fontSize: '1.2rem',
                    letterSpacing: '2px',
                    textShadow: '0 0 10px rgba(0, 255, 157, 0.5)'
                }}>NPC : 001</h2>

                <div style={{ color: '#666', fontSize: '0.8rem', letterSpacing: '1px' }}>ID: NPC-001</div>
            </div>

            {/* OCEAN Scores */}
            <div style={{ marginBottom: '25px' }}>
                <ProgressBar label="O fsdfs" value={scores.openness} color="#00ff9d" />
                <ProgressBar label="C" value={scores.conscientiousness} color="#00ff9d" />
                <ProgressBar label="E" value={scores.extraversion} color="#00ff9d" />
                <ProgressBar label="A" value={scores.agreeableness} color="#00ff9d" />
                <ProgressBar label="N" value={scores.neuroticism} color="#00ff9d" />
            </div>

            {/* P-Factor Display */}
            <div style={{
                borderTop: '1px solid #333',
                paddingTop: '15px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span style={{ color: '#888', letterSpacing: '1px', fontSize: '0.9rem' }}>P-FACTOR</span>
                <span style={{
                    color: '#00ffff',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    textShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
                    fontFamily: 'monospace'
                }}>
                    {pFactor.toFixed(4)}
                </span>
            </div>

            {/* Retention Display */}
            <div style={{
                borderTop: '1px solid #333',
                paddingTop: '15px',
                marginTop: '15px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start'
            }}>
                <div>
                    <span style={{ color: '#888', letterSpacing: '1px', fontSize: '0.8rem' }}>RETENTION</span>
                    <div style={{
                        color: parseFloat(retention) >= 40 ? '#00ff9d' : parseFloat(retention) >= 30 ? '#ffcc00' : '#ff3300',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        textShadow: '0 0 10px rgba(0, 255, 157, 0.5)',
                        fontFamily: 'monospace'
                    }}>
                        {retention}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#666', fontSize: '0.7rem' }}>
                        {parseFloat(retention) >= 40 ? 'PHASE 1 (FAST)' : 'PHASE 2 (SLOW)'}
                    </div>
                    <div style={{
                        color: parseFloat(retention) >= 40 ? '#00ff9d' : parseFloat(retention) >= 30 ? '#ffcc00' : '#ff3300',
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                    }}>
                        {parseFloat(retention) >= 40 ? 'CLEAR RECALL' : parseFloat(retention) >= 30 ? 'UNCERTAIN RECALL' : 'RECONSTRUCTION REQUIRED'}
                    </div>
                </div>
            </div>

            {/* Debug Info & Refresh Button */}
            <div style={{
                borderTop: '1px solid #333',
                paddingTop: '10px',
                marginTop: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span style={{ color: '#666', fontSize: '0.7rem' }}>
                    ID: {oceanData?.report_id?.slice(-8) || 'N/A'}
                </span>
                <button
                    onClick={() => {
                        setLoading(true);
                        fetchOceanData();
                    }}
                    style={{
                        background: '#00ff9d',
                        border: 'none',
                        padding: '5px 10px',
                        borderRadius: '4px',
                        color: '#000',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    🔄 REFRESH
                </button>
            </div>

            {/* Confidence Display */}
            <div style={{
                borderTop: '1px solid #333',
                paddingTop: '10px',
                marginTop: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span style={{ color: '#666', fontSize: '0.7rem', letterSpacing: '1px' }}>CONFIDENCE</span>
                <div style={{ textAlign: 'right' }}>
                    <span style={{
                        color: '#888',
                        fontSize: '0.9rem',
                        fontFamily: 'monospace',
                        marginRight: '8px'
                    }}>{confidence.score.toFixed(4)}</span>
                    <span style={{
                        color: confidence.label === 'High Confidence' ? '#00ff9d' :
                            confidence.label === 'Medium Confidence' ? '#ffcc00' : '#ff3300',
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                    }}>{confidence.label.toUpperCase()}</span>
                </div>
            </div>
        </div>
    );
};

export default OceanWidget;
