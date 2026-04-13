import axios from 'axios';

const api = axios.create({
    // Use explicit 127.0.0.1 to avoid localhost resolution ambiguity (v4/v6)
    baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5001/api',
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});

console.log("[API] Axios initialized with baseURL:", api.defaults.baseURL);

const getTokenForContext = () => {
    // Priority 1: Current Path Context
    const path = window.location.pathname;
    let preferredRole = null;
    if (path.startsWith('/super-admin')) preferredRole = 'SUPER_ADMIN';
    else if (path.startsWith('/admin')) preferredRole = 'ADMIN';
    else if (path.startsWith('/theatre-owner') || path.startsWith('/theatre/') || path.startsWith('/screen/') || path.startsWith('/seat-map-builder')) preferredRole = 'THEATRE_OWNER';
    else if (path.startsWith('/staff')) preferredRole = 'SUB_MEMBER';

    const getStoredToken = (role) => {
        const stored = sessionStorage.getItem(`session_${role}`);
        if (!stored) return null;
        try {
            return JSON.parse(stored).token;
        } catch (e) {
            return null;
        }
    };

    // Try preferred role first
    if (preferredRole) {
        const token = getStoredToken(preferredRole);
        if (token) return token;
    }

    // Priority 2: Last Active Role
    const lastActiveRole = sessionStorage.getItem('activeRole');
    if (lastActiveRole) {
        const token = getStoredToken(lastActiveRole);
        if (token) return token;
    }

    // Priority 3: Any management token (Fallback)
    const roles = ['SUPER_ADMIN', 'ADMIN', 'THEATRE_OWNER', 'SUB_MEMBER'];
    for (const r of roles) {
        const token = getStoredToken(r);
        if (token) return token;
    }

    // Priority 4: Audience/User token
    return getStoredToken('AUDIENCE');
};

api.interceptors.request.use(
    (config) => {
        const token = getTokenForContext();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`[API-SEND] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
        return config;
    },
    (error) => Promise.reject(error)
);

// Reachability Test on Init
(async () => {
    try {
        const testRes = await fetch('http://127.0.0.1:5001/api/health');
        const data = await testRes.json();
        console.log("[SYSTEM] Backend Reachv4 Connection:", data.status);
    } catch (e) {
        console.error("[SYSTEM] Backend Reachv4 FAIL:", e.message);
        try {
            const testRes2 = await fetch('http://localhost:5001/api/health');
            const data2 = await testRes2.json();
            console.log("[SYSTEM] Backend ReachLocalhost Connection:", data2.status);
        } catch (e2) {
            console.error("[SYSTEM] Backend ReachLocalhost FAIL:", e2.message);
        }
    }
})();

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const { response, config } = error;
        console.error(`[API ERROR] ${config?.method?.toUpperCase()} ${config?.url}:`,
            response ? `${response.status} ${JSON.stringify(response.data)}` : error.message);

        if (response && response.status === 401) {
            console.error("Session expired, redirecting...");
            // Clear all auth sessions from sessionStorage
            Object.keys(sessionStorage).forEach(key => {
                if (key.startsWith('session_')) sessionStorage.removeItem(key);
            });
            if (sessionStorage.getItem('activeRole')) sessionStorage.removeItem('activeRole');

            // Force redirect if not on public page
            if (window.location.pathname !== '/' && !window.location.pathname.includes('/login')) {
                window.location.href = '/?expired=true';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
