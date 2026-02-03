import React, { useEffect } from 'react';
import { initDigtalHumanHistoryData, initDigtalHumanRealtimeButton } from '../lib/realtime';

const NavTalkWidget = () => {
    useEffect(() => {
        let cleanupRealtime = null;
        let isMounted = true;

        async function setup() {
            // This prepares the history and the connection logic
            await initDigtalHumanHistoryData();

            if (!isMounted) return;

            // This links the <video> and <button> IDs to the NavTalk backend
            const cleanup = await initDigtalHumanRealtimeButton();

            if (isMounted) {
                cleanupRealtime = cleanup;
            } else {
                // If unmounted while waiting, cleanup immediately
                if (typeof cleanup === 'function') cleanup();
            }
        }

        setup();

        return () => {
            isMounted = false;
            if (typeof cleanupRealtime === 'function') {
                cleanupRealtime();
            }
        };
    }, []);

    return (
        /* YOUR ANTIGRAVITY CONTAINER (THE GREEN AREA) */
        /* YOUR ANTIGRAVITY CONTAINER (THE GREEN AREA) */
        <div className="floating-npc-container" style={{
            position: 'relative',
            width: '300px',  /* Fixed width for better control */
            height: '300px', /* Fixed height to match width (circle) */
            margin: '0 auto', /* Center horizontally */
            marginTop: '20px',
            background: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(20px)',
            borderRadius: '50%', // Circular for Antigravity look
            border: '2px solid var(--neon-green)',
            boxShadow: '0 0 30px rgba(0, 255, 65, 0.3)',
            overflow: 'hidden',
            animation: 'float 6s ease-in-out infinite' /* Restore floating animation */
        }}>

            {/* 1. STATIC IMAGE (Shows before the video starts) */}
            <img
                id="character-static-image"
                src="https://api.navtalk.ai/uploadFiles/navtalk.Zoe.png"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {/* 2. THE LIVE VIDEO (The NPC will appear here) */}
            <video
                id="character-avatar-video"
                style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                    display: 'none' // Logic in realtime.js will toggle this to 'block'
                }}
            />

            {/* 3. ACTIVATION BUTTON (Hidden or Styled as a UI element) */}
            <button
                id="btnRealtime"
                style={{
                    position: 'absolute',
                    bottom: '20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'var(--neon-green)',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    cursor: 'pointer',
                    zIndex: 10
                }}
            >
                START LINK
            </button>
        </div>
    );
};

export default NavTalkWidget;