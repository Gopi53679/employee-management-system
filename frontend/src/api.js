import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1/',
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor: attach DRF Token if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('ems_token');
        if (token) {
            config.headers.Authorization = `Token ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: handle 401 session expiration gracefully
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Unauthorized or token expired
            if (localStorage.getItem('ems_token')) {
                localStorage.removeItem('ems_token');
                localStorage.removeItem('ems_user');
                sessionStorage.setItem('ems_just_signed_out', 'true');
                // Only redirect if not already on the login page
                if (!window.location.pathname.includes('/login')) {
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

export default api;
