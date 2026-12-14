import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { userApi } from '../../api/userApi';
import type { AuthUser } from '../../types/auth.types';
import type {
  AvatarFilePayload,
  PaginationMeta,
  SearchUsersParams,
  SearchUsersResult,
  UpdateProfileRequest,
} from '../../types/user.types';
import { parseApiError, type ParsedApiError } from '../../utils/apiError';

export interface UserState {
  searchQuery: string;
  searchResults: AuthUser[];
  searchMeta: PaginationMeta | null;
  searchStatus: 'idle' | 'loading' | 'loadingMore';
  searchError: string | null;
  updateProfileStatus: 'idle' | 'loading';
  updateAvatarStatus: 'idle' | 'loading';
  profileError: ParsedApiError | null;
}

const initialState: UserState = {
  searchQuery: '',
  searchResults: [],
  searchMeta: null,
  searchStatus: 'idle',
  searchError: null,
  updateProfileStatus: 'idle',
  updateAvatarStatus: 'idle',
  profileError: null,
};

export const searchUsersThunk = createAsyncThunk<
  SearchUsersResult & { query: string; page: number },
  SearchUsersParams,
  { rejectValue: ParsedApiError }
>('user/searchUsers', async ({ q, page = 1, limit = 10 }, { rejectWithValue }) => {
  try {
    const trimmed = q.trim();
    const result = await userApi.searchUsers({ q: trimmed, page, limit });
    return { ...result, query: trimmed, page };
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const updateMyProfile = createAsyncThunk<
  AuthUser,
  UpdateProfileRequest,
  { rejectValue: ParsedApiError }
>('user/updateMyProfile', async (payload, { rejectWithValue }) => {
  try {
    return await userApi.updateProfile(payload);
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

export const updateMyAvatar = createAsyncThunk<
  AuthUser,
  AvatarFilePayload,
  { rejectValue: ParsedApiError }
>('user/updateMyAvatar', async (file, { rejectWithValue }) => {
  try {
    return await userApi.updateAvatar(file);
  } catch (err) {
    return rejectWithValue(parseApiError(err));
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    clearSearch(state) {
      state.searchQuery = '';
      state.searchResults = [];
      state.searchMeta = null;
      state.searchStatus = 'idle';
      state.searchError = null;
    },
    clearProfileError(state) {
      state.profileError = null;
    },
    resetUserState() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(searchUsersThunk.pending, (state, action) => {
        const requestedPage = action.meta.arg.page ?? 1;
        state.searchStatus = requestedPage > 1 ? 'loadingMore' : 'loading';
        state.searchError = null;
      })
      .addCase(searchUsersThunk.fulfilled, (state, action) => {
        state.searchStatus = 'idle';
        state.searchQuery = action.payload.query;
        state.searchMeta = action.payload.meta;
        if (action.payload.page > 1) {
          const existingIds = new Set(state.searchResults.map(u => u.id));
          const uniqueNext = action.payload.users.filter(
            u => !existingIds.has(u.id),
          );
          state.searchResults.push(...uniqueNext);
        } else {
          state.searchResults = action.payload.users;
        }
      })
      .addCase(searchUsersThunk.rejected, (state, action) => {
        state.searchStatus = 'idle';
        state.searchError =
          action.payload?.message ?? 'Unable to search users right now.';
      })

      .addCase(updateMyProfile.pending, state => {
        state.updateProfileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateMyProfile.fulfilled, state => {
        state.updateProfileStatus = 'idle';
        state.profileError = null;
      })
      .addCase(updateMyProfile.rejected, (state, action) => {
        state.updateProfileStatus = 'idle';
        state.profileError = action.payload ?? {
          message: 'Unable to update profile.',
        };
      })

      .addCase(updateMyAvatar.pending, state => {
        state.updateAvatarStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateMyAvatar.fulfilled, state => {
        state.updateAvatarStatus = 'idle';
        state.profileError = null;
      })
      .addCase(updateMyAvatar.rejected, (state, action) => {
        state.updateAvatarStatus = 'idle';
        state.profileError = action.payload ?? {
          message: 'Unable to upload avatar.',
        };
      })
      .addMatcher(
        action =>
          action.type === 'auth/logout/fulfilled' ||
          action.type === 'auth/logout/rejected' ||
          action.type === 'auth/sessionExpired',
        () => initialState,
      );
  },
});

export const {
  setSearchQuery,
  clearSearch,
  clearProfileError,
  resetUserState,
} = userSlice.actions;

export const userReducer = userSlice.reducer;
