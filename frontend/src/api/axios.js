import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api', // Адрес вашего Laravel API
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

// Перехватчик запросов: добавляем токен, если он есть в localStorage
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;