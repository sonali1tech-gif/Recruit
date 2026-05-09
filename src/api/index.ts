import axios from 'axios';
import type { Candidate, CandidatesResponse, DashboardStats, JDMatchResult } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://hackathon-backend-ly5y.onrender.com/api',
});

export const candidatesApi = {
  getAll: (params: Record<string, string | number>) =>
    api.get<CandidatesResponse>('/candidates', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Candidate>(`/candidates/${id}`).then((r) => r.data),

  uploadCV: (formData: FormData) =>
    api.post<Candidate>('/candidates/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  updateStatus: (id: string, status: string, changedBy = 'HR Team') =>
    api.patch<Candidate>(`/candidates/${id}/status`, { status, changedBy }).then((r) => r.data),

  updateProfile: (id: string, data: { appliedRole?: string; department?: string }) =>
    api.patch<Candidate>(`/candidates/${id}`, data).then((r) => r.data),

  addNote: (id: string, text: string, addedBy = 'HR Team') =>
    api.post<Candidate>(`/candidates/${id}/notes`, { text, addedBy }).then((r) => r.data),

  getDashboard: () =>
    api.get<DashboardStats>('/candidates/stats/dashboard').then((r) => r.data),

  jdMatch: (jobDescription: string) =>
    api.post<JDMatchResult[]>('/candidates/jd-match', { jobDescription }).then((r) => r.data),

  aiSearch: (query: string) =>
    api.post<Candidate[]>('/candidates/search/ai', { query }).then((r) => r.data),

  exportCSV: (status?: string) => {
    const url = `${api.defaults.baseURL}/candidates/export/csv${status && status !== 'all' ? `?status=${status}` : ''}`;
    window.open(url, '_blank');
  },

  getCVUrl: (cvFileName: string) => {
    const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
    return `${base}/uploads/${cvFileName}`;
  },
};

export default api;
