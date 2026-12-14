import type { AuthUser } from './auth.types';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SearchUsersApiResponse extends PaginationMeta {
  success: boolean;
  message: string;
  data: AuthUser[];
}

export interface SearchUsersResult {
  users: AuthUser[];
  meta: PaginationMeta;
}

export interface SearchUsersParams {
  q: string;
  page?: number;
  limit?: number;
}

export interface UpdateProfileRequest {
  name?: string;
  bio?: string;
}

export interface AvatarFilePayload {
  uri: string;
  type: string;
  name: string;
}

