import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ENV } from '../config/env';
import {
  clearStoredTokens,
  getMemoryAccessToken,
  getStoredAccessToken,
  saveAccessToken,
} from '../services/tokenStorage';
import type { ApiResponse, RefreshResponseData } from '../types/auth.types';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface AuthHandlers {
  onTokenRefreshed?: (token: string) => void;
  onSessionExpired?: () => void;
}

let authHandlers: AuthHandlers = {};

export function configureApiAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers;
}

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT_MS,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

const AUTH_NO_RETRY_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null): void {
  failedQueue.forEach(pending => {
    if (error || !token) {
      pending.reject(error);
    } else {
      pending.resolve(token);
    }
  });
  failedQueue = [];
}

apiClient.interceptors.request.use(async config => {
  const token = getMemoryAccessToken() ?? (await getStoredAccessToken());
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url ?? '';

    const shouldSkipRefresh =
      !originalRequest ||
      status !== 401 ||
      originalRequest._retry ||
      AUTH_NO_RETRY_PATHS.some(path => url.includes(path)) ||
      url.includes('/auth/logout');

    if (shouldSkipRefresh) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(newToken => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } =
        await refreshClient.post<ApiResponse<RefreshResponseData>>(
          '/auth/refresh',
        );
      const newAccessToken = data.data.accessToken;

      await saveAccessToken(newAccessToken);
      authHandlers.onTokenRefreshed?.(newAccessToken);
      processQueue(null, newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      await clearStoredTokens();
      authHandlers.onSessionExpired?.();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

