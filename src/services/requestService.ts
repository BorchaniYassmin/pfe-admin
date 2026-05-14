import api from '../api/api';
import { CinVerificationStatus, DashboardStats, Request, RequestAction, RequestStatus } from '../types';

export const getAllRequests = async (status?: RequestStatus): Promise<Request[]> => {
  if (status) {
    const response = await api.get<Request[]>(`/requests/admin/status/${status}`);
    return response.data;
  }
  const response = await api.get<Request[]>('/requests/admin/all');
  return response.data;
};

export const searchRequests = async (keyword: string): Promise<Request[]> => {
  const response = await api.get<Request[]>('/requests/admin/search', {
    params: { keyword },
  });
  return response.data;
};

export const getRequestById = async (id: string): Promise<Request> => {
  const response = await api.get<Request>(`/requests/${id}`);
  return response.data;
};

export const approveRequest = async (id: string, comment?: string): Promise<Request> => {
  const response = await api.patch<Request>(`/requests/${id}/approve`, { comment });
  return response.data;
};

export const rejectRequest = async (id: string, reason: string): Promise<Request> => {
  const response = await api.patch<Request>(`/requests/${id}/reject`, { reason });
  return response.data;
};

export const markUnderReview = async (id: string): Promise<void> => {
  await api.post('/request-actions/under-review', { requestId: id });
};

export const addNote = async (id: string, comment: string): Promise<void> => {
  await api.post('/request-actions/note', { requestId: id, comment });
};

export const getRequestActions = async (id: string): Promise<RequestAction[]> => {
  const response = await api.get<RequestAction[]>(`/request-actions/request/${id}`);
  return response.data;
};

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>('/requests/admin/stats');
  return response.data;
};

export const getCinStatus = async (requestId: string): Promise<CinVerificationStatus> => {
  const response = await api.get<CinVerificationStatus>(
    `/requests/${requestId}/cin-verification/status`
  );
  return response.data;
};
