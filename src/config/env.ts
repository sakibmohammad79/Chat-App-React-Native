import { Platform } from 'react-native';

const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const DEV_PORT = 3000;
const PROD_ORIGIN = 'https://chat-app-backend-9rvh.onrender.com';
const API_PREFIX = '/api/v1';

const BASE_ORIGIN = __DEV__
  ? `http://${DEV_HOST}:${DEV_PORT}`
  : PROD_ORIGIN;

// Render free tier cold start observed at ~52s, so allow 65s timeout.
export const ENV = {
  API_BASE_URL: `${BASE_ORIGIN}${API_PREFIX}`,
  SOCKET_URL: BASE_ORIGIN,
  REQUEST_TIMEOUT_MS: 65000,
} as const;
