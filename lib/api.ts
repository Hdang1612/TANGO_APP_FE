import axios, { InternalAxiosRequestConfig } from 'axios';
import { useLoadingStore } from '@/store/useLoadingStore';
import { getToken } from '@/lib/authToken';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipLoading?: boolean;
  }
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler: () => void = () => {};

/** Gọi khi server từ chối token đang dùng */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
}

// Request Interceptor: Activate global loading overlay
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (!config.skipLoading) {
      useLoadingStore.getState().startLoading();
    }
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    useLoadingStore.getState().stopLoading();
    return Promise.reject(error);
  },
);

// Response Interceptor: Deactivate global loading overlay
api.interceptors.response.use(
  (response) => {
    if (!response.config?.skipLoading) {
      useLoadingStore.getState().stopLoading();
    }
    return response;
  },
  (error) => {
    if (!error.config?.skipLoading) {
      useLoadingStore.getState().stopLoading();
    }
    // Bỏ qua request gửi bằng token cũ, ví dụ vừa đăng nhập lại
    const token = getToken();
    if (
      error.response?.status === 401 &&
      token &&
      error.config?.headers?.Authorization === `Bearer ${token}`
    ) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

export default api;
