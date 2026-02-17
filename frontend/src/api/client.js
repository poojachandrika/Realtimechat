/**
 * API client configuration using axios.
 * Handles authentication token and base URL.
 */
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if available
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Authentication API
export const authAPI = {
    register: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },

    login: async (email, password) => {
        // OAuth2 format requires application/x-www-form-urlencoded
        const params = new URLSearchParams();
        params.append('username', email); // OAuth2 uses 'username' field
        params.append('password', password);

        const response = await axios.post(`${API_BASE_URL}/auth/login`, params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await apiClient.get('/auth/me');
        return response.data;
    },
};

// Chat API
export const chatAPI = {
    getUsers: async () => {
        const response = await apiClient.get('/chat/users');
        return response.data;
    },

    getMessageHistory: async (otherUserId) => {
        const response = await apiClient.get(`/chat/messages/${otherUserId}`);
        return response.data;
    },
    uploadFile: async (file) => {
        const form = new FormData();
        form.append('file', file);

        const response = await apiClient.post('/chat/upload', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },
};

export default apiClient;
