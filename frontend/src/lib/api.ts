import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: attach access token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh-token');
        const newToken = data.data.accessToken;
        useAuthStore.getState().setAccessToken(newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── API Methods ──────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: unknown) => api.post('/auth/register', data),
  login: (data: unknown) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refreshToken: () => api.post('/auth/refresh-token'),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data: unknown) => api.post('/auth/reset-password', data),
  verifyEmail: (token: string) => api.get(`/auth/verify-email/${token}`),
  getMe: () => api.get('/auth/me'),
};

export const jobApi = {
  getJobs: (params: unknown) => api.get('/jobs', { params }),
  getJobById: (id: string) => api.get(`/jobs/${id}`),
  getFeaturedJobs: () => api.get('/jobs/featured'),
  getTrendingJobs: () => api.get('/jobs/trending'),
  getMyJobs: (params?: unknown) => api.get('/jobs/employer/my-jobs', { params }),
  createJob: (data: unknown) => api.post('/jobs', data),
  updateJob: (id: string, data: unknown) => api.put(`/jobs/${id}`, data),
  deleteJob: (id: string) => api.delete(`/jobs/${id}`),
  closeJob: (id: string) => api.patch(`/jobs/${id}/close`),
};

export const applicationApi = {
  apply: (jobId: string, data: unknown) => api.post(`/applications/jobs/${jobId}/apply`, data),
  withdraw: (id: string) => api.patch(`/applications/${id}/withdraw`),
  updateStatus: (id: string, data: unknown) => api.patch(`/applications/${id}/status`, data),
  getMyApplications: (params?: unknown) => api.get('/applications/my', { params }),
  getEmployerApplications: (params?: unknown) => api.get('/applications/employer', { params }),
};

export const candidateApi = {
  getProfile: () => api.get('/candidate/profile'),
  updateProfile: (data: unknown) => api.put('/candidate/profile', data),
  uploadResume: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/candidate/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  saveJob: (jobId: string) => api.post(`/candidate/saved-jobs/${jobId}`),
  unsaveJob: (jobId: string) => api.delete(`/candidate/saved-jobs/${jobId}`),
  getSavedJobs: () => api.get('/candidate/saved-jobs'),
  getDashboard: () => api.get('/candidate/dashboard'),
};

export const employerApi = {
  getProfile: () => api.get('/employer/profile'),
  updateProfile: (data: unknown) => api.put('/employer/profile', data),
  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append('logo', file);
    return api.post('/employer/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getDashboard: () => api.get('/employer/dashboard'),
  getAnalytics: () => api.get('/employer/analytics'),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params?: unknown) => api.get('/admin/users', { params }),
  suspendUser: (id: string, reason: string) => api.patch(`/admin/users/${id}/suspend`, { reason }),
  activateUser: (id: string) => api.patch(`/admin/users/${id}/activate`),
  verifyEmployer: (id: string) => api.patch(`/admin/employers/${id}/verify`),
  featureJob: (id: string, isFeatured: boolean) => api.patch(`/admin/jobs/${id}/feature`, { isFeatured }),
  deleteJob: (id: string) => api.delete(`/admin/jobs/${id}`),
  getAnalytics: () => api.get('/admin/analytics'),
};
