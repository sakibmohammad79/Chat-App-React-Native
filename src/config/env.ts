import { Platform } from 'react-native';

const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const DEV_PORT = 3000;
const API_PREFIX = '/api/v1';

// For physical devices during development, replace DEV_HOST with your machine LAN IP
// or run: adb reverse tcp:3000 tcp:3000 (then use 'localhost').
export const ENV = {
  API_BASE_URL: __DEV__
    ? `http://${DEV_HOST}:${DEV_PORT}${API_PREFIX}`
    : `https://${DEV_HOST}${API_PREFIX}`,
  REQUEST_TIMEOUT_MS: 15000,
} as const;

