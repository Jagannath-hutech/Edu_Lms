import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - Add token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - Handle token expiry
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    me: () => api.get('/auth/me'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (data) => api.put('/auth/change-password', data),
    updateProfilePicture: (formData) => api.post('/auth/profile-picture', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
};

// Department APIs
export const departmentAPI = {
    getAll: () => api.get('/college/departments'),
    create: (data) => api.post('/college/departments', data),
    update: (id, data) => api.put(`/college/departments/${id}`, data),
    delete: (id) => api.delete(`/college/departments/${id}`),
};

// Teacher APIs
export const teacherAPI = {
    getAll: () => api.get('/college/teachers'),
    create: (data) => api.post('/college/teachers', data),
    update: (id, data) => api.put(`/college/teachers/${id}`, data),
    delete: (id) => api.delete(`/college/teachers/${id}`),
};

// Student APIs
export const studentAPI = {
    getAll: () => api.get('/college/students'),
    create: (data) => api.post('/college/students', data),
    update: (id, data) => api.put(`/college/students/${id}`, data),
    delete: (id) => api.delete(`/college/students/${id}`),
};

// Class APIs
export const classAPI = {
    getAll: () => api.get('/college/classes'),
    create: (data) => api.post('/college/classes', data),
    update: (id, data) => api.put(`/college/classes/${id}`, data),
    delete: (id) => api.delete(`/college/classes/${id}`),
};

// Course APIs
export const courseAPI = {
    getAll: () => api.get('/college/courses'),
    create: (data) => api.post('/college/courses', data),
    update: (id, data) => api.put(`/college/courses/${id}`, data),
    delete: (id) => api.delete(`/college/courses/${id}`),
    assignTeacher: (courseId, teacherId) => api.post(`/college/courses/${courseId}/assign-teacher`, { teacher_id: teacherId }),
    removeTeacher: (courseId, teacherId) => api.delete(`/college/courses/${courseId}/remove-teacher/${teacherId}`),
};

// Timetable APIs
export const timetableAPI = {
    getByClass: (classId) => api.get(`/college/timetable/class/${classId}`),
    create: (data) => api.post('/college/timetable', data),
    delete: (id) => api.delete(`/college/timetable/${id}`),
};

// Dashboard APIs
export const dashboardAPI = {
    getStats: () => api.get('/college/dashboard/stats'),
};

export default api;
