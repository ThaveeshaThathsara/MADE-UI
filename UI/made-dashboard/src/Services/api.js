// API Service for MADE Backend
const API_BASE_URL = 'http://localhost:8000';

/**
 * Fetch all OCEAN scores from the backend
 * @returns {Promise<Object>} Response with OCEAN data
 */
export const fetchAllOceanScores = async () => {
    try {
        console.log('🔄 [API Service] Fetching all OCEAN scores...');
        const response = await fetch(`${API_BASE_URL}/api/all-ocean-scores`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('📊 [API Service] Received data:', data);

        return data;
    } catch (error) {
        console.error('❌ [API Service] Error fetching OCEAN scores:', error);
        throw error;
    }
};

/**
 * Calculate retention using Ebbinghaus formula
 * R = P × e^(-t/S)
 * @param {number} pFactor - Personality factor
 * @param {number} days - Days elapsed (default: 0)
 * @param {number} strength - Memory strength (default: 2.8)
 * @returns {number} Retention value (0-1)
 */
export const calculateRetention = (pFactor, days = 0) => {
    const S_FAST = 1.47;
    const S_SLOW = 4.07;
    const TRANSITION_THRESHOLD = 0.40;

    // Phase 1: Fast Decay
    const rFast = pFactor * Math.exp(-days / S_FAST);

    if (rFast >= TRANSITION_THRESHOLD) {
        return Math.max(0, rFast);
    }

    // Phase 2: Slow Decay
    // t_transition = -S_FAST * ln(0.40 / P)
    const tTransition = -S_FAST * Math.log(TRANSITION_THRESHOLD / pFactor);

    if (days <= tTransition) {
        return rFast;
    }

    const tInSlow = days - tTransition;
    const rSlow = TRANSITION_THRESHOLD * Math.exp(-tInSlow / S_SLOW);

    return Math.max(0, rSlow);
};

/**
 * Calculate confidence level based on retention.
 * Formula: Confidence = Retention ± random(0, 0.15) (Weise et al., 2024)
 * @param {number} retention - The current memory retention level (0.0 to 1.0).
 * @returns {Object} { confidence, label }
 */
export const calculateConfidence = (retention) => {
    // Random variation between -0.15 and +0.15
    const variation = (Math.random() * 0.3) - 0.15;
    let confidence = retention + variation;

    // Clamp confidence between 0.0 and 1.0
    confidence = Math.max(0.0, Math.min(1.0, confidence));

    // Determine confidence band
    let label = "Confused";
    if (confidence >= 0.8) label = "High Confidence";
    else if (confidence >= 0.6) label = "Medium Confidence";
    else if (confidence >= 0.4) label = "Low Confidence";
    else if (confidence >= 0.3) label = "Very Low Confidence";

    return {
        score: parseFloat(confidence.toFixed(4)),
        label: label
    };
};

/**
 * Get the most recent OCEAN score entry with calculated retention
 * @returns {Promise<Object>} Most recent OCEAN data with retention
 */
export const getMostRecentOceanScore = async () => {
    try {
        const response = await fetchAllOceanScores();

        if (response.success && response.data && response.data.length > 0) {
            const mostRecent = response.data[0];

            // Calculate retention dynamically (Day 0 for now)
            const retention = calculateRetention(mostRecent.p_factor, 0, 2.8);

            // Add retention to the data object
            const dataWithRetention = {
                ...mostRecent,
                retention: parseFloat(retention.toFixed(4)),
                // Ensure we have the timestamp for live calculation
                saved_at: mostRecent.saved_at || mostRecent.timestamp || new Date().toISOString()
            };

            console.log('✅ [API Service] Most recent entry:', dataWithRetention);
            console.log('   📋 Report ID:', dataWithRetention.report_id);
            console.log('   🧠 P-Factor:', dataWithRetention.p_factor);
            console.log('   📊 Retention (calculated):', dataWithRetention.retention);
            console.log('   📊 OCEAN Normalized:', dataWithRetention.ocean_normalized);

            return dataWithRetention;
        }

        console.warn('⚠️ [API Service] No data found');
        return null;
    } catch (error) {
        console.error('❌ [API Service] Error getting most recent score:', error);
        throw error;
    }
};

/**
 * Fetch OCEAN score by report ID
 * @param {string} reportId - The report ID to fetch
 * @returns {Promise<Object>} OCEAN data for the specified report
 */
export const fetchOceanScoreById = async (reportId) => {
    try {
        console.log(`🔄 [API Service] Fetching OCEAN score for report: ${reportId}`);
        const response = await fetch(`${API_BASE_URL}/api/get-ocean-scores/${reportId}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('📊 [API Service] Received data:', data);

        return data;
    } catch (error) {
        console.error('❌ [API Service] Error fetching OCEAN score by ID:', error);
        throw error;
    }
};

/**
 * Save new OCEAN scores to the backend
 * @param {Object} oceanData - OCEAN scores data to save
 * @returns {Promise<Object>} Response from backend
 */
export const saveOceanScores = async (oceanData) => {
    try {
        console.log('🔄 [API Service] Saving OCEAN scores:', oceanData);
        const response = await fetch(`${API_BASE_URL}/api/save-ocean-scores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(oceanData),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ [API Service] Save successful:', data);

        return data;
    } catch (error) {
        console.error('❌ [API Service] Error saving OCEAN scores:', error);
        throw error;
    }
};

/**
 * Calculate task priority using Alister et al. (2024) formula:
 * Vk(t) = Kk * TRk(t) / TAk(t)
 * @param {number} importance - Subjective importance (0-1)
 * @param {number} requiredTime - Time required (mins)
 * @param {number} availableTime - Time available (mins)
 * @returns {Object} { score, label }
 */
export const calculatePriority = (importance, requiredTime, availableTime) => {
    if (availableTime <= 0) {
        return { score: 10.0, label: 'Critical Priority (Time Expired)' };
    }
    const priority = importance * (requiredTime / availableTime);
    return {
        score: parseFloat(priority.toFixed(4)),
        label: `Priority Vk: ${priority.toFixed(4)}`
    };
};

/**
 * Save a new task to the backend
 * @param {Object} taskData - Task info (name, importance, required, available, report_id)
 */
export const saveTask = async (taskData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/save-task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData),
        });
        if (!response.ok) throw new Error('Failed to save task');
        return await response.json();
    } catch (error) {
        console.error('❌ [API Service] Error saving task:', error);
        throw error;
    }
};

/**
 * Fetch all tasks for a specific report ID
 * @param {string} reportId - The report ID to fetch tasks for
 */
export const fetchTasks = async (reportId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/get-tasks/${reportId}`);
        if (!response.ok) throw new Error('Failed to fetch tasks');
        return await response.json();
    } catch (error) {
        console.error('❌ [API Service] Error fetching tasks:', error);
        throw error;
    }
};

/**
 * Fetch real-time retention data for monitoring
 */
export const monitorRetention = async (reportId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/ocean-retention/${reportId}`);
        if (!response.ok) throw new Error('Failed to fetch retention status');
        return await response.json();
    } catch (error) {
        // console.error('❌ Monitor Error:', error); // Ssssh, keep console clean for the monitor logs
        return null;
    }
};

/**
 * Generate a linguistic NPC response based on current metrics
 * @param {string} reportId 
 * @param {string} baseMemory 
 */
export const generateNpcResponse = async (reportId, baseMemory = "The last assigned task") => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/generate-npc-response/${reportId}?base_memory=${encodeURIComponent(baseMemory)}`, {
            method: 'POST'
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("❌ Error generating response:", error);
        throw error;
    }
};
