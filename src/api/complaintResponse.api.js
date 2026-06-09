import api from './axios';

export const createResponse = (complaintId, data) =>
  api.post(`/complaint/${complaintId}/response`, data);

export const getResponsesByComplaintId = (complaintId) =>
  api.get(`/complaint/${complaintId}/responses`);

export const getAllResponses = () => api.get('/complaint-response/all');
