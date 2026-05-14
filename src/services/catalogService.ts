import api from '../api/api';
import { ChecklistItem, Document, Offre } from '../types';

export const getOffers = async (): Promise<Offre[]> => {
  const response = await api.get<Offre[]>('/offers');
  return response.data;
};

export const getChecklist = async (): Promise<ChecklistItem[]> => {
  const response = await api.get<ChecklistItem[]>('/checklists');
  return response.data;
};

export const getDocumentsByRequest = async (requestId: string): Promise<Document[]> => {
  const response = await api.get<Document[]>(`/documents/request/${requestId}`);
  return response.data;
};
