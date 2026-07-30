import axios from 'axios';

const api = axios.create({
    baseURL: 'http://adyevaha.beget.tech/api',   
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 15000,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);


api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            window.dispatchEvent(new Event('authChanged'));
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;