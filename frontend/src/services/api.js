import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000', 
});

// Додаємо токен до кожного запиту
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default API;


export const getFormulas = () => API.get('/api/formulas');
export const createFormula = (data) => API.post('/api/formulas', data);
export const deleteFormula = (id) => API.delete(`/api/formulas/${id}`);
export const evaluateFormula = (data) => API.post('/api/formulas/evaluate', data);
