import api from './axios';

export const getComplaints = (params = {}) => api.get('/complaint', { params });
export const getComplaintById = (id) => api.get(`/complaint/${id}`);
export const createComplaint = (formData) =>
  api.post('/complaint', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const updateComplaint = (id, formData) =>
  api.put(`/complaint/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  
export const deleteComplaint = (id) => api.delete(`/complaint/${id}`);
export const updateComplaintStatus = (id, data) =>
  api.put(`/complaint/${id}/status`, data);
