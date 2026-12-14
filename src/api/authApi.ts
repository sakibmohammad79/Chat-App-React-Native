import { apiClient } from './apiClient';
import type {
  ApiResponse,
  AuthResponseData,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../types/auth.types';

export const authApi = {
  async register(payload: RegisterRequest): Promise<AuthResponseData> {
    const { data } = await apiClient.post<ApiResponse<AuthResponseData>>(
      '/auth/register',
      payload,
    );
    return data.data;
  },

  async login(payload: LoginRequest): Promise<AuthResponseData> {
    const { data } = await apiClient.post<ApiResponse<AuthResponseData>>(
      '/auth/login',
      payload,
    );
    return data.data;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/users/me');
    return data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<null>>('/auth/logout');
  },
};

