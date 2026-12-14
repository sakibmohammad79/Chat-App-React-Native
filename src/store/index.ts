import { configureStore } from '@reduxjs/toolkit';
import { configureApiAuthHandlers } from '../api/apiClient';
import {
  authReducer,
  sessionExpired,
  tokenRefreshed,
} from './slices/authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

configureApiAuthHandlers({
  onTokenRefreshed: token => {
    store.dispatch(tokenRefreshed(token));
  },
  onSessionExpired: () => {
    store.dispatch(sessionExpired());
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

