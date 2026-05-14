import api from '../api/api';
import { AdminUser, AdminRole } from '../types';

interface LoginResponse {
  admin: AdminUser;
  token: string;
}

const STATIC_EMAIL = 'test@test.com';
const STATIC_PASSWORD = 'Ab@cde#123';

const mockAdmin: AdminUser = {
  id: '1',
  username: 'testadmin',
  email: 'test@test.com',
  role: AdminRole.SUPER_ADMIN,
  firstName: 'Yassmine',
  lastName: 'Admin',
};

export const login = async (email: string, password: string): Promise<LoginResponse> => {
  if (email === STATIC_EMAIL && password === STATIC_PASSWORD) {
    return { admin: mockAdmin, token: 'static-dev-token' };
  }
  const response = await api.post<LoginResponse>('/admin/login', { email, password });
  return response.data;
};
