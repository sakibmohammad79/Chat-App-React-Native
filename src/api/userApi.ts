import { apiClient } from './apiClient';
import type { ApiResponse, AuthUser } from '../types/auth.types';
import type {
  AvatarFilePayload,
  SearchUsersApiResponse,
  SearchUsersParams,
  SearchUsersResult,
  UpdateProfileRequest,
} from '../types/user.types';

export const userApi = {
  async updateProfile(payload: UpdateProfileRequest): Promise<AuthUser> {
    const { data } = await apiClient.patch<ApiResponse<AuthUser>>(
      '/users/me',
      payload,
    );
    return data.data;
  },

  async updateAvatar(file: AvatarFilePayload): Promise<AuthUser> {
    const formData = new FormData();
    formData.append('avatar', {
      uri: file.uri,
      type: file.type,
      name: file.name,
    } as unknown as Blob);

    const { data } = await apiClient.post<ApiResponse<AuthUser>>(
      '/users/me/avatar',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return data.data;
  },

  async searchUsers({
    q,
    page = 1,
    limit = 10,
  }: SearchUsersParams): Promise<SearchUsersResult> {
    const { data } = await apiClient.get<SearchUsersApiResponse>(
      '/users/search',
      {
        params: { q, page, limit },
      },
    );

    return {
      users: data.data,
      meta: {
        total: data.total,
        page: data.page,
        limit: data.limit,
        totalPages: data.totalPages,
        hasNextPage: data.hasNextPage,
        hasPrevPage: data.hasPrevPage,
      },
    };
  },
};

