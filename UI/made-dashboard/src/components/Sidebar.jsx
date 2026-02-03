import React, { useState, useEffect, useCallback } from 'react';
import { getMostRecentOceanScore, calculateConfidence, generateNpcResponse } from '../Services/api';

const Sidebar = () => {
    const [oceanData, setOceanData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [retention, setRetention] = useState(0);
    const [confidence, setConfidence] = useState({ score: 0, label: 'Initializing...' });
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            console.log('🔄 [Sidebar] Fetching fresh OCEAN data...');
            const data = await getMostRecentOceanScore();
            if (data) {
                setOceanData(data);
            }
        } catch (error) {
            console.error(" [Sidebar] Fetch error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleRefresh = async () => {
        if (!oceanData) return;
        setRefreshKey(prev => prev + 1);
        try {
            console.log('🧠 [Sidebar] Manually triggering Linguistic Engine...');
            
            await generateNpcResponse(oceanData.report_id);
           
            window.dispatchEvent(new CustomEvent('neural-data-refreshed'));
        } catch (error) {
            console.error("❌ [Sidebar] Refresh trigger failed:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [fetchData, refreshKey]);

    const [lastTriggeredLabel, setLastTriggeredLabel] = useState("");

    useEffect(() => {
        if (!oceanData || !oceanData.saved_at || !oceanData.p_factor) return;

        const timer = setInterval(() => {
            const savedAt = new Date(oceanData.saved_at).getTime();
            const now = Date.now();

            const elapsedMs = now - savedAt;
            const gameDays = elapsedMs / 60000;

            const calcRetention = oceanData.p_factor * Math.exp(-gameDays / 2.8);
            const finalRetention = Math.max(0.3, calcRetention);
            setRetention(finalRetention);

            const conf = calculateConfidence(finalRetention);
            setConfidence(conf);

            if (finalRetention <= 0.3) {
                clearInterval(timer);
            }
        }, 100);

        return () => clearInterval(timer);
    }, [oceanData]);

    useEffect(() => {
        if (!confidence.label || confidence.label === 'Initializing...') return;

        if (lastTriggeredLabel !== "" && lastTriggeredLabel !== confidence.label) {
            console.log(`🧠 [Behavioral Engine] Confidence Shift Detected: ${lastTriggeredLabel} -> ${confidence.label}. Regenerating NPC dialogue...`);
            handleRefresh();
        }
        setLastTriggeredLabel(confidence.label);
    }, [confidence.label, oceanData?.report_id]);

    const getRetentionColor = (val) => {
        const pct = val * 100;
        if (pct >= 40) return '#00ff9d'; 
        if (pct >= 30) return '#ffcc00'; 
        return '#ff3300'; 
    };

    const getRetentionLabel = (val) => {
        const pct = val * 100;
        if (pct >= 40) return 'CLEAR RECALL';
        if (pct >= 30) return 'UNCERTAIN RECALL';
        return 'RECONSTRUCTION REQUIRED';
    };

    const getPhaseLabel = (val) => {
        const pct = val * 100;
        return pct >= 40 ? 'PHASE 1 (FAST)' : 'PHASE 2 (SLOW)';
    };

    if (loading && !oceanData) {
        return (
            <div className="glass-panel" style={{ padding: '24px', color: '#888', textAlign: 'center' }}>
                <div className="loading-spinner"></div>
                Initializing Neural Link...
            </div>
        );
    }

    if (!oceanData) return null;

    const scores = oceanData.ocean_normalized;
    const traits = [
        { label: 'O', value: scores.openness, color: '#00ff9d' },
        { label: 'C', value: scores.conscientiousness, color: '#00ff9d' },
        { label: 'E', value: scores.extraversion, color: '#00ff9d' },
        { label: 'A', value: scores.agreeableness, color: '#00ff9d' },
        { label: 'N', value: scores.neuroticism, color: '#00ff9d' }
    ];

    return (
        <div className="sidebar-container" style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            color: '#fff',
            fontFamily: 'monospace'
        }}>
            {/* Header */}
            <div className="glass-panel" style={{ padding: '20px', borderBottom: '2px solid #333' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                    <div style={{
                        width: '50px', height: '50px', borderRadius: '8px',
                        border: '1px solid #00ff9d', background: '#111',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '24px'
                    }}>👤</div>
                    <div>
                        <h2 style={{ fontSize: '1.1rem', margin: 0, color: '#00ff9d' }}>NPC : 001</h2>
                        <span style={{ fontSize: '0.7rem', color: '#666' }}>ID: {oceanData.report_id.slice(-8)}</span>
                    </div>
                </div>
            </div>

            {/* OCEAN Trait Bars */}
            <div className="glass-panel" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {traits.map(trait => (
                        <div key={trait.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ width: '15px', color: '#888' }}>{trait.label}</span>
                            <div style={{ flex: 1, height: '6px', background: '#222', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{
                                    width: `${trait.value * 100}%`,
                                    height: '100%',
                                    background: 'linear-gradient(90deg, #00ff9d, #00ffff)',
                                    boxShadow: '0 0 10px rgba(0, 255, 157, 0.3)',
                                    transition: 'width 0.5s ease-out'
                                }}></div>
                            </div>
                            <span style={{ width: '35px', textAlign: 'right', fontSize: '0.8rem' }}>{trait.value.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* P-Factor & Retention */}
            <div className="glass-panel" style={{ padding: '20px', flex: 1 }}>
                <div style={{ marginBottom: '25px' }}>
                    <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '5px' }}>P-FACTOR</div>
                    <div style={{ fontSize: '1.8rem', color: '#00ffff', fontWeight: 'bold' }}>
                        {oceanData.p_factor.toFixed(4)}
                    </div>
                </div>

                <div style={{ borderTop: '1px solid #333', paddingTop: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <div>
                            <div style={{ fontSize: '0.8rem', color: '#888' }}>RETENTION</div>
                            <div style={{ fontSize: '2rem', color: getRetentionColor(retention), fontWeight: 'bold', transition: 'color 0.3s' }}>
                                {(retention * 100).toFixed(2)}%
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.7rem', color: '#888' }}>{getPhaseLabel(retention)}</div>
                            <div style={{ fontSize: '0.75rem', color: getRetentionColor(retention), fontWeight: 'bold' }}>
                                {getRetentionLabel(retention)}
                            </div>
                        </div>
                    </div>

                    {/* Animated Progress Bar */}
                    <div style={{ height: '12px', background: '#111', borderRadius: '6px', overflow: 'hidden', border: '1px solid #333' }}>
                        <div style={{
                            width: `${retention * 100}%`,
                            height: '100%',
                            background: getRetentionColor(retention),
                            boxShadow: `0 0 15px ${getRetentionColor(retention)}44`,
                            transition: 'width 0.1s linear, background 0.3s ease'
                        }}></div>
                    </div>

                    {retention < 0.3 && (
                        <div style={{ marginTop: '10px', color: '#ff3300', fontSize: '0.7rem', animation: 'pulse 1s infinite' }}>
                            ⚠️ CRITICAL: RECONSTRUCTION REQUIRED
                        </div>
                    )}
                </div>

                <button
                    onClick={handleRefresh}
                    style={{
                        marginTop: '30px', width: '100%', padding: '10px',
                        background: 'transparent', border: '1px solid #444',
                        color: '#888', cursor: 'pointer', borderRadius: '4px',
                        fontSize: '0.8rem', transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => { e.target.style.borderColor = '#00ff9d'; e.target.style.color = '#fff'; }}
                    onMouseOut={(e) => { e.target.style.borderColor = '#444'; e.target.style.color = '#888'; }}
                >
                    🔄 REFRESH NEURAL DATA
                </button>

                {/* Confidence Display */}
                <div style={{ marginTop: '20px', borderTop: '1px solid #333', paddingTop: '15px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', letterSpacing: '1px' }}>CONFIDENCE (Weise et al. 2024)</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <div style={{ fontSize: '1.2rem', color: '#888', fontWeight: 'bold' }}>
                            {confidence.score.toFixed(4)}
                        </div>
                        <div style={{
                            fontSize: '0.8rem',
                            color: confidence.label === 'High Confidence' ? '#00ff9d' :
                                confidence.label === 'Medium Confidence' ? '#ffcc00' : '#ff3300',
                            fontWeight: 'bold'
                        }}>
                            {confidence.label.toUpperCase()}
                        </div>
                    </div>
                </div>

            </div>

            <style>{`
                .glass-panel {
                    background: rgba(15, 15, 15, 0.8);
                    border: 1px solid #333;
                    border-radius: 12px;
                    backdrop-filter: blur(10px);
                }
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.5; }
                    100% { opacity: 1; }
                }
                .loading-spinner {
                    border: 2px solid #222;
                    border-top: 2px solid #00ff9d;
                    border-radius: 50%;
                    width: 20px; height: 20px;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 10px;
                }
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};
export default Sidebar;
