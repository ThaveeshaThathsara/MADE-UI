import React, { useState, useEffect, useCallback } from 'react';
import TaskModal from './TaskModal';
import { fetchTasks, calculatePriority, getMostRecentOceanScore, calculateConfidence } from '../Services/api';

const PriorityBadge = ({ level, score }) => {
    let color = 'var(--text-dim)';
    let bg = 'rgba(255,255,255,0.1)';

    if (level === 'HIGH') { color = '#ff3366'; bg = 'rgba(255, 51, 102, 0.2)'; }
    if (level === 'MED') { color = '#ffcc00'; bg = 'rgba(255, 204, 0, 0.2)'; }
    if (level === 'LOW') { color = '#00ffff'; bg = 'rgba(0, 255, 255, 0.2)'; }

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>Vk: {score.toFixed(2)}</span>
            <span style={{
                padding: '2px 10px',
                borderRadius: '4px',
                fontSize: '0.65rem',
                fontWeight: 'bold',
                color: color,
                backgroundColor: 'transparent',
                border: `1px solid ${color}`,
                letterSpacing: '1px'
            }}>
                {level}
            </span>
        </div>
    );
};

const TaskManager = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [tasks, setTasks] = useState([]);
    const [oceanData, setOceanData] = useState(null);
    const [retention, setRetention] = useState(0);
    const [confidence, setConfidence] = useState(0);

    const loadData = useCallback(async () => {
        try {
            const data = await getMostRecentOceanScore();
            if (data) {
                setOceanData(data);
                const taskResponse = await fetchTasks(data.report_id);
                if (taskResponse.success) setTasks(taskResponse.tasks);
            }
        } catch (err) {
            console.error('TaskManager load error:', err);
        }
    }, []);

    useEffect(() => {
        loadData();
        const handleRefresh = () => loadData();
        window.addEventListener('task-assigned', handleRefresh);
        return () => window.removeEventListener('task-assigned', handleRefresh);
    }, [loadData]);

    // Live monitor loop for TAk and Urgency
    useEffect(() => {
        const interval = setInterval(() => {
            if (!oceanData) return;

            // Update NPC stats for the list display
            const savedAt = new Date(oceanData.saved_at).getTime();
            const now = Date.now();
            const gameDays = (now - savedAt) / 60000;
            const currentRet = oceanData.p_factor * Math.exp(-gameDays / 2.8);
            setRetention(currentRet);

            const conf = calculateConfidence(currentRet);
            setConfidence(conf.score);

            // Re-render tasks to update Vk
            setTasks(prev => [...prev]);
        }, 1000);
        return () => clearInterval(interval);
    }, [oceanData]);

    const getUrgencyLabel = (vk) => {
        if (vk >= 5.0) return 'HIGH';
        if (vk >= 2.0) return 'MED';
        return 'LOW';
    };

    return (
        <div className="glass-panel" style={{ height: '100%', padding: '24px', display: 'flex', flexDirection: 'column', position: 'relative', background: 'rgba(10, 10, 15, 0.95)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '1.2rem', fontFamily: 'monospace', letterSpacing: '4px', color: 'var(--neon-cyan)', textShadow: '0 0 10px rgba(0,255,255,0.2)' }}>TASK MANAGER</h2>
                <button
                    onClick={() => setIsModalOpen(true)}
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--neon-green)',
                        color: 'var(--neon-green)',
                        padding: '6px 16px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: '0 0 10px rgba(0,255,65,0.1)'
                    }}>+ NEW</button>
            </div>

            {/* Input Area */}
            <div style={{ marginBottom: '32px', padding: '24px', background: 'rgba(0,0,0,0.4)', borderRadius: '8px', border: '1px solid rgba(0,255,65,0.1)' }}>
                <div style={{ marginBottom: '12px', fontSize: '0.7rem', color: '#666', letterSpacing: '1px' }}>ACTIVE TASK</div>
                <div style={{ fontSize: '1.4rem', color: 'var(--neon-green)', marginBottom: '20px', fontWeight: 'bold' }}>
                    {tasks.length > 0 ? tasks[0].task_name : 'No Active Task'}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        style={{ flex: 1, padding: '16px', background: 'var(--neon-green)', color: '#000', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', letterSpacing: '2px', fontSize: '0.9rem' }}>
                        ASSIGN TASK
                    </button>
                </div>
            </div>

            {/* Task List */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tasks.map(task => {
                    const elapsedMins = (Date.now() - new Date(task.created_at)) / 60000;
                    const currentAvailable = Math.max(0, task.available_time_tak - elapsedMins);
                    const prioObj = calculatePriority(task.importance_kk, task.required_time_trk, currentAvailable);
                    const urgency = getUrgencyLabel(prioObj.score);

                    return (
                        <div key={task._id} style={{
                            padding: '16px',
                            background: 'rgba(255,255,255,0.03)',
                            borderRadius: '4px',
                            borderLeft: `4px solid ${urgency === 'HIGH' ? '#ff3366' : urgency === 'MED' ? '#ffcc00' : '#00ffff'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '1rem', color: '#eee' }}>{task.task_name}</span>
                                <PriorityBadge level={urgency} score={prioObj.score} />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                                <span>RET: <span style={{ color: 'var(--neon-green)' }}>{(retention * 100).toFixed(0)}%</span></span>
                                <span>CON: <span style={{ color: 'var(--neon-cyan)' }}>{(confidence * 100).toFixed(0)}%</span></span>
                                <span>DAYS: <span style={{ color: '#eee' }}>{(currentAvailable).toFixed(1)}</span></span>
                            </div>

                            {/* Urgency Progress Bar */}
                            <div style={{ height: '3px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                                <div style={{
                                    width: `${Math.min(100, (currentAvailable / task.available_time_tak) * 100)}%`,
                                    height: '100%',
                                    background: urgency === 'HIGH' ? '#ff3366' : urgency === 'MED' ? '#ffcc00' : '#00ffff',
                                    transition: 'width 1s linear'
                                }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};

export default TaskManager;
