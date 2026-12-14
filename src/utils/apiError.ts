import type { AxiosError } from 'axios';
import type { ApiErrorBody } from '../types/auth.types';

export interface ParsedApiError {
  message: string;
  fieldErrors?: Record<string, string>;
  statusCode?: number;
}

export function parseApiError(error: unknown): ParsedApiError {
  const axiosError = error as AxiosError<ApiErrorBody | string> | undefined;

  if (axiosError?.code === 'ECONNABORTED') {
    return {
      message: 'Request timed out. Please try again.',
    };
  }

  if (!axiosError?.response) {
    return {
      message:
        'Unable to reach server. Check your internet connection and try again.',
    };
  }

  const { status, data } = axiosError.response;

  if (status === 429) {
    return {
      statusCode: status,
      message:
        typeof data === 'string'
          ? data
          : data?.message || 'Too many requests. Please wait and try again.',
    };
  }

  if (typeof data === 'object' && data !== null) {
    const fieldErrors: Record<string, string> = {};

    if (data.errors) {
      for (const [key, messages] of Object.entries(data.errors)) {
        const firstMessage = messages?.[0];
        if (firstMessage) {
          fieldErrors[key] = firstMessage;
        }
      }
    }

    const hasFieldErrors = Object.keys(fieldErrors).length > 0;

    return {
      statusCode: status,
      message:
        hasFieldErrors && status === 422
          ? 'Please correct the highlighted fields.'
          : data.message || 'Something went wrong. Please try again.',
      fieldErrors: hasFieldErrors ? fieldErrors : undefined,
    };
  }

  if (status >= 500) {
    return {
      statusCode: status,
      message: 'Server error. Please try again later.',
    };
  }

  return {
    statusCode: status,
    message: 'Something went wrong. Please try again.',
  };
}

