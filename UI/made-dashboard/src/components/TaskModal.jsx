import React, { useState, useEffect } from 'react';
import { saveTask, getMostRecentOceanScore } from '../Services/api';

const TaskModal = ({ isOpen, onClose }) => {
    const [priority, setPriority] = useState('MED');
    const [deadline, setDeadline] = useState(24);
    const [taskName, setTaskName] = useState('');
    const [oceanData, setOceanData] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            getMostRecentOceanScore().then(data => {
                if (data) setOceanData(data);
            });
        }
    }, [isOpen]);

    const handleSaveTask = async () => {
        if (!taskName || !oceanData) return;
        setIsSaving(true);
        try {
            // Map Priority Labels to Kk Importance values
            const kMap = { 'LOW': 0.3, 'MED': 0.6, 'HIGH': 1.0 };

            const taskData = {
                task_name: taskName,
                importance_kk: kMap[priority],
                required_time_trk: 5, // Default TRk (can be refined later)
                available_time_tak: deadline, // TAk mapping
                report_id: oceanData.report_id
            };

            await saveTask(taskData);
            onClose();
            // Trigger a global or parent refresh if needed
            window.dispatchEvent(new CustomEvent('task-assigned'));
        } catch (err) {
            console.error('Task assignment failed:', err);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(5, 5, 5, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.3s ease'
        }}>
            <div className="glass-panel" style={{
                width: '500px',
                background: 'rgba(10, 10, 15, 0.95)',
                border: '1px solid rgba(138, 43, 226, 0.3)', /* Purple tint border */
                boxShadow: '0 0 30px rgba(138, 43, 226, 0.15), inset 0 0 20px rgba(0, 0, 0, 0.5)',
                padding: '32px',
                position: 'relative',
                display: 'flex', flexDirection: 'column', gap: '24px'
            }}>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h2 style={{
                        fontFamily: 'monospace',
                        color: 'var(--neon-cyan)',
                        letterSpacing: '2px',
                        fontSize: '1.2rem',
                        textShadow: '0 0 10px rgba(0, 255, 255, 0.3)'
                    }}>
                        NEW TASK DELEGATION
                    </h2>
                    <button onClick={onClose} style={{
                        background: 'transparent', border: 'none', color: 'var(--text-dim)', fontSize: '1.5rem', cursor: 'pointer'
                    }}>×</button>
                </div>

                {/* Task Description */}
                <div>
                    <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '8px', letterSpacing: '1px' }}>TASK DESCRIPTION</label>
                    <textarea
                        placeholder="Enter instructions for NPC..."
                        value={taskName}
                        onChange={(e) => setTaskName(e.target.value)}
                        style={{
                            width: '100%', height: '100px',
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid rgba(0, 255, 65, 0.3)',
                            borderRadius: '8px',
                            color: '#fff',
                            padding: '12px',
                            fontFamily: 'Rajdhani',
                            fontSize: '1rem',
                            resize: 'none',
                            outline: 'none',
                            boxShadow: '0 0 10px rgba(0, 255, 65, 0.05)'
                        }}
                    />
                </div>

                {/* Priority Selector */}
                <div>
                    <label style={{ display: 'block', color: 'var(--text-dim)', fontSize: '0.8rem', marginBottom: '12px', letterSpacing: '1px' }}>PRIORITY LEVEL ($K_k$)</label>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        {['LOW', 'MED', 'HIGH'].map(p => (
                            <button
                                key={p}
                                onClick={() => setPriority(p)}
                                style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: '20px',
                                    border: priority === p ? '1px solid var(--neon-green)' : '1px solid rgba(255,255,255,0.1)',
                                    background: priority === p ? 'rgba(0, 255, 65, 0.1)' : 'transparent',
                                    color: priority === p ? 'var(--neon-green)' : 'var(--text-dim)',
                                    fontWeight: 'bold',
                                    letterSpacing: '1px',
                                    boxShadow: priority === p ? '0 0 15px rgba(0, 255, 65, 0.2)' : 'none',
                                    transition: 'all 0.3s ease'
                                }}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Deadline Slider */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <label style={{ color: 'var(--text-dim)', fontSize: '0.8rem', letterSpacing: '1px' }}>AVAILABLE TIME ($TA_k$)</label>
                        <span className="neon-text-cyan" style={{ fontFamily: 'monospace' }}>{deadline}H</span>
                    </div>
                    <input
                        type="range"
                        min="1" max="72"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        style={{
                            width: '100%',
                            accentColor: 'var(--neon-cyan)',
                            height: '4px',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '2px',
                            appearance: 'auto',
                            cursor: 'pointer'
                        }}
                    />
                </div>

                {/* Action Button */}
                <button style={{
                    marginTop: '16px',
                    padding: '16px',
                    background: 'var(--neon-green)',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#000',
                    fontFamily: 'Orbitron',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    letterSpacing: '2px',
                    boxShadow: '0 0 20px rgba(0, 255, 65, 0.4)',
                    cursor: 'pointer',
                    transition: 'transform 0.2s'
                }}
                    onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'}
                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                    onClick={handleSaveTask}
                    disabled={isSaving || !taskName}
                >
                    {isSaving ? 'ASSIGNING...' : 'ASSIGN TO NPC'}
                </button>

            </div>
            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
        </div>
    );
};

export default TaskModal;
