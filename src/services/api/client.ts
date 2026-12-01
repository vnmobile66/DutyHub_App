
import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';

import {
  getAuthToken,
  clearAllAuth,
} from '@/services/storage/secureStore';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

let onUnauthorizedCallback: (() => void) | null = null;
let isHandlingUnauthorized = false;

export function setOnUnauthorizedCallback(cb: () => void) {
  onUnauthorizedCallback = cb;
}

// REQUEST INTERCEPTOR
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getAuthToken();

      if (token) {
        config.headers.set(
          'Authorization',
          `Bearer ${token}`
        );
      } else {
        console.warn(
          '[API AUTH] Không tìm thấy Access Token:',
          config.url
        );
      }

      // Chỉ ghi nhận trạng thái, tuyệt đối không log giá trị JWT.
      console.log('[API REQUEST]', {
        url: config.url,
        hasToken: Boolean(token),
      });

      return config;
    } catch (error) {
      console.error('[API AUTH] Lỗi đọc Access Token:', error);
      return Promise.reject(error);
    }
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
apiClient.interceptors.response.use(
  (response) => response,

  async (
    error: AxiosError<{
      message?: string;
      error?: {
        code?: string;
        details?: unknown;
      };
    }>
  ) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    const authorization = String(
      error.config?.headers?.Authorization ||
        (typeof error.config?.headers?.get === 'function'
          ? error.config.headers.get('Authorization')
          : '') ||
        ''
    );

    const hasSentToken = authorization.startsWith('Bearer ');

    // Không tự đăng xuất khi API đăng nhập hoặc refresh token thất bại.
    const isAuthEndpoint =
      /\/(auth\/login|auth\/refresh|login)(\/|$|\?)/i.test(url);

    if (
      status === 401 &&
      hasSentToken &&
      !isAuthEndpoint &&
      !isHandlingUnauthorized
    ) {
      isHandlingUnauthorized = true;

      try {
        await clearAllAuth();

        if (onUnauthorizedCallback) {
          onUnauthorizedCallback();
        }
      } catch (clearError) {
        console.error(
          '[API AUTH] Lỗi xóa phiên đăng nhập:',
          clearError
        );
      } finally {
        isHandlingUnauthorized = false;
      }
    }

    let serverMessage =
      error.response?.data?.message ||
      error.response?.data?.error?.code ||
      error.message ||
      'Đã xảy ra lỗi khi kết nối máy chủ.';

    if (!error.response) {
      serverMessage =
        'Không thể kết nối tới máy chủ DutyHub. Vui lòng kiểm tra kết nối mạng hoặc trạng thái Backend.';
    } else {
      const details = error.response.data?.error?.details as
        | { fieldErrors?: Record<string, string[]> }
        | undefined;
      if (details?.fieldErrors) {
        const firstField = Object.entries(details.fieldErrors).find(
          ([, msgs]) => Array.isArray(msgs) && msgs.length > 0
        );
        if (firstField) {
          serverMessage = `${serverMessage} (${firstField[0]}: ${firstField[1][0]})`;
        }
      }
    }

    // Giữ nguyên AxiosError để có thể kiểm tra status và response.
    error.message = serverMessage;

    return Promise.reject(error);
  }
);
