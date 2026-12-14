import { configureStore } from '@reduxjs/toolkit';
import { configureApiAuthHandlers } from '../api/apiClient';
import {
  authReducer,
  sessionExpired,
  tokenRefreshed,
} from './slices/authSlice';
import { conversationReducer } from './slices/conversationSlice';
import { messageReducer } from './slices/messageSlice';
import { userReducer } from './slices/userSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    conversation: conversationReducer,
    message: messageReducer,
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

