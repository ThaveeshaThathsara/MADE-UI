import React, { useState, useEffect, useCallback } from 'react';
import NavTalkWidget from './NavTalkWidget';
import { getMostRecentOceanScore, generateNpcResponse } from '../Services/api';

const CenterPanel = () => {
    const [oceanData, setOceanData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const fetchData = useCallback(async () => {
        setRefreshing(true);
        try {
            const data = await getMostRecentOceanScore();
            if (data) {
                setOceanData(data);
            }
        } catch (error) {
            console.error(" [CenterPanel] Fetch error:", error);
        } finally {
            setLoading(false);
            setTimeout(() => setRefreshing(false), 800);
        }
    }, []);

    const handleToggleGeneration = async () => {
        const newState = !isGenerating;
        setIsGenerating(newState);

        if (newState && oceanData?.report_id) {
            console.log(" [Neural engine] Resume: Syncing with Google Gemini...");
            setRefreshing(true);
            try {
               
                const result = await generateNpcResponse(oceanData.report_id);

                if (result && result.success && result.response) {
                   
                    setOceanData(prev => ({
                        ...prev,
                        last_linguistic_response: result.response,
                        confidence_at_generation: result.metadata?.confidence_score || prev.confidence_at_generation,
                        retention_at_generation: result.metadata?.retention_val || prev.retention_at_generation
                    }));
                }

                fetchData(); 
            } catch (err) {
                console.error(" [Neural engine] Generation start-up failed:", err);
            } finally {
                setRefreshing(false);
            }
        } else {
            console.log("⏸️ [Neural engine] Paused: No more LLM calls will be triggered.");
        }
    };

    useEffect(() => {
        fetchData();
        const handleRefreshEvent = () => {
           
            if (isGenerating) {
                console.log(" [CenterPanel] Neural shift detected, regenerating dialogue...");
                fetchData();
            } else {
                console.log(" [CenterPanel] Neural shift detected but generation is PAUSED.");
            }
        };
        window.addEventListener('neural-data-refreshed', handleRefreshEvent);
        return () => window.removeEventListener('neural-data-refreshed', handleRefreshEvent);
    }, [fetchData, isGenerating]);

    if (loading && !oceanData) {
        return <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#444' }}>Neural Link Establishing...</div>;
    }

    const linguisticResponse = refreshing ? "Regenerating neural patterns..." :
        (oceanData?.last_linguistic_response || "Standby for neural input. Memory retrieval in progress...");

    const confidenceAtGen = oceanData?.confidence_at_generation || 0;
    const retentionAtGen = (oceanData?.retention_at_generation || 0) * 100;

    const getConfidenceLabel = (score) => {
        if (score >= 0.8) return "High Confidence";
        if (score >= 0.6) return "Medium Confidence";
        if (score >= 0.4) return "Low Confidence";
        if (score >= 0.3) return "Very Low Confidence";
        return "Confused";
    };

    const getConfidenceColor = (score) => {
        if (score >= 0.8) return 'var(--neon-green)';
        if (score >= 0.6) return '#ffcc00';
        return '#ff3366';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '24px' }}>

            {/* Main Avatar Display - Replaced with NavTalk Widget */}
            <div style={{ flex: 2, position: 'relative' }}>
                <NavTalkWidget apiKey="sk_navtalk_ekyKujOV5AMfRxMw3zONcSOGdLfv6lRv" />

                {/* Overlaid stats */}
                <div style={{ position: 'absolute', top: '24px', right: '24px', textAlign: 'right', zIndex: 10 }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', letterSpacing: '1px' }}>AVG RETENTION</div>
                    <div className="neon-text-cyan" style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>
                        {retentionAtGen.toFixed(0)}%
                    </div>
                </div>

                {/* Uplink Control Button: START / PAUSE */}
                <div style={{ position: 'absolute', bottom: '24px', right: '24px', zIndex: 20 }}>
                    <button
                        onClick={handleToggleGeneration}
                        className="glass-panel"
                        style={{
                            padding: '12px 24px',
                            cursor: 'pointer',
                            color: isGenerating ? 'var(--neon-green)' : '#fff',
                            border: `1px solid ${isGenerating ? 'var(--neon-green)' : '#ff3366'}`,
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            letterSpacing: '2px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: isGenerating ? 'rgba(0, 255, 157, 0.1)' : 'rgba(255, 51, 102, 0.1)',
                            transition: 'all 0.3s ease',
                            borderRadius: '8px'
                        }}
                    >
                        <div style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '2px',
                            background: isGenerating ? 'var(--neon-green)' : '#ff3366',
                            boxShadow: isGenerating ? '0 0 10px var(--neon-green)' : '0 0 10px #ff3366',
                            animation: isGenerating ? 'pulse 1.5s infinite' : 'none'
                        }}></div>
                        {isGenerating ? 'GENERATION ACTIVE' : 'START GENERATION'}
                    </button>
                    {!isGenerating && (
                        <div style={{ fontSize: '0.6rem', color: '#ff3366', textAlign: 'center', marginTop: '8px', letterSpacing: '1px' }}>
                            [LLM ENGINE PAUSED]
                        </div>
                    )}
                </div>
            </div>

            {/* Lower Panel: Console / Memory Log */}
            <div className="glass-panel" style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
                <div style={{
                    fontFamily: 'monospace',
                    fontSize: '1rem',
                    lineHeight: '1.6',
                    borderLeft: `3px solid ${getConfidenceColor(confidenceAtGen)}`,
                    paddingLeft: '16px',
                    transition: 'all 0.5s ease',
                    opacity: refreshing ? 0.6 : 1
                }}>
                    <span style={{ color: 'var(--text-dim)' }}>&gt; </span>
                    <span style={{ color: '#eee' }}>"{linguisticResponse}"</span>
                </div>

                <div style={{ marginTop: '24px', display: 'flex', gap: '24px', fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'monospace' }}>
                    <span>[CONFIDENCE: <span style={{ color: getConfidenceColor(confidenceAtGen) }}>{getConfidenceLabel(confidenceAtGen).toUpperCase()}</span>]</span>
                    <span>[RETENTION: <span style={{ color: 'var(--neon-cyan)' }}>{retentionAtGen.toFixed(1)}%</span>]</span>
                    <span>[SOURCE: <span style={{ color: isGenerating ? 'var(--neon-green)' : 'var(--text-dim)' }}>{isGenerating ? 'LIVE_GOOGLE_SDK' : 'STATIC_CACHE'}</span>]</span>
                </div>
            </div>

            <style>{`
                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.6; transform: scale(1.2); }
                    100% { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default CenterPanel;
