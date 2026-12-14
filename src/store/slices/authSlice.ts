import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { authApi } from '../../api/authApi';
import {
  clearStoredTokens,
  getStoredAccessToken,
  saveAccessToken,
  setMemoryAccessToken,
} from '../../services/tokenStorage';
import { updateMyAvatar, updateMyProfile } from './userSlice';
import type {
  AuthResponseData,
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../../types/auth.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isBootstrapping: boolean;
  isAuthenticated: boolean;
  loginStatus: 'idle' | 'loading';
  registerStatus: 'idle' | 'loading';
  logoutStatus: 'idle' | 'loading';
  error: ParsedApiError | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isBootstrapping: true,
  isAuthenticated: false,
  loginStatus: 'idle',
  registerStatus: 'idle',
  logoutStatus: 'idle',
  error: null,
};

export const restoreSession = createAsyncThunk<AuthResponseData | null>(
  'auth/restoreSession',
  async () => {
    const storedToken = await getStoredAccessToken();
    if (!storedToken) {
      return null;
    }

    setMemoryAccessToken(storedToken);

    try {
      const user = await authApi.getMe();
      const latestToken = (await getStoredAccessToken()) ?? storedToken;
      return { user, accessToken: latestToken };
    } catch {
      await clearStoredTokens();
      return null;
    }
  },
);

export const loginUser = createAsyncThunk<
  AuthResponseData,
  LoginRequest,
  { rejectValue: ParsedApiError }
>('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const result = await authApi.login(payload);
    await saveAccessToken(result.accessToken);
    return result;
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const registerUser = createAsyncThunk<
  AuthResponseData,
  RegisterRequest,
  { rejectValue: ParsedApiError }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const result = await authApi.register(payload);
    await saveAccessToken(result.accessToken);
    return result;
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch {
    // Always clear local session even if server token already expired
  } finally {
    await clearStoredTokens();
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    tokenRefreshed(state, action: PayloadAction<string>) {
      state.accessToken = action.payload;
    },
    sessionExpired(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.error = { message: 'Session expired. Please sign in again.' };
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.pending, state => {
        state.isBootstrapping = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isBootstrapping = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSession.rejected, state => {
        state.isBootstrapping = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
      })

      .addCase(loginUser.pending, state => {
        state.loginStatus = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loginStatus = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loginStatus = 'idle';
        state.error = action.payload ?? {
          message: 'Unable to sign in. Please try again.',
        };
      })

      .addCase(registerUser.pending, state => {
        state.registerStatus = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.registerStatus = 'idle';
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.registerStatus = 'idle';
        state.error = action.payload ?? {
          message: 'Unable to create account. Please try again.',
        };
      })

      .addCase(logoutUser.pending, state => {
        state.logoutStatus = 'loading';
      })
      .addCase(logoutUser.fulfilled, state => {
        state.logoutStatus = 'idle';
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, state => {
        state.logoutStatus = 'idle';
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(updateMyProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(updateMyAvatar.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const { tokenRefreshed, sessionExpired, clearAuthError } =
  authSlice.actions;

export const authReducer = authSlice.reducer;

