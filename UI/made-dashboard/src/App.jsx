import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CenterPanel from './components/CenterPanel';
import TaskManager from './components/TaskManager';
import { getMostRecentOceanScore } from './Services/api';

function App() {
    const [pFactor, setPFactor] = useState("---");

    useEffect(() => {
        const fetchPFactor = async () => {
            try {
                console.log(' [App] Fetching P-Factor...');
                const data = await getMostRecentOceanScore();

                if (data && data.p_factor) {
                    console.log(' [App] P-Factor received:', data.p_factor);
                    setPFactor(data.p_factor.toFixed(2));
                }
            } catch (error) {
                console.error("[App] Failed to fetch P-Factor:", error);
            }
        };

        fetchPFactor();
    }, []);

    return (
        <div className="app-container" style={{
            height: '100vh',
            width: '100vw',
            padding: '24px',
            boxSizing: 'border-box',
            display: 'grid',
            gridTemplateColumns: '300px 1fr 320px', /* Sidebar | Center | Right Panel */
            gridTemplateRows: '60px 1fr', /* Header | Content */
            gap: '24px'
        }}>

            {/* Top Bar Area (Spans full width) */}
            <header style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
                <div style={{ display: 'flex', gap: '32px', fontSize: '0.9rem', fontFamily: 'monospace', color: 'var(--neon-green)' }}>
                    <div>DAY: <span className="neon-text-cyan">003</span></div>
                    <div>TIME: <span className="neon-text-cyan">14:30</span></div>
                    <div>NPC: <span className="neon-text-cyan">NPC : 001</span></div>
                </div>

                <div className="glass-panel" style={{ padding: '8px 24px', border: '1px solid var(--neon-green)', borderRadius: '20px' }}>
                    <span style={{ fontSize: '0.8rem', marginRight: '8px' }}>P-FACTOR:</span>
                    <span className="neon-text-cyan" style={{ fontWeight: 'bold' }}>{pFactor}</span>
                </div>
            </header>

            {/* Left Sidebar */}
            <aside style={{ gridColumn: '1 / 2', height: '100%' }}>
                <Sidebar />
            </aside>

            {/* Center Content */}
            <main style={{ gridColumn: '2 / 3', height: '100%' }}>
                <CenterPanel />
            </main>

            {/* Right Sidebar */}
            <aside style={{ gridColumn: '3 / 4', height: '100%' }}>
                <TaskManager />
            </aside>

        </div>
    );
}

export default App;
