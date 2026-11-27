import { create } from 'zustand';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { api } from '@/lib/api';
import { getToken, setToken } from '@/lib/authToken';

// 'unknown': chưa đọc được trình duyệt (lúc render trên server)
type AuthStatus = 'unknown' | 'guest' | 'admin';

interface AuthState {
  status: AuthStatus;
  init: () => void;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  expire: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'unknown',

  init: () => {
    if (!getToken()) return set({ status: 'guest' });
    // Hiện giao diện quản lý ngay, server từ chối token thì interceptor gọi expire
    set({ status: 'admin' });
    api.get('/auth/me', { skipLoading: true }).catch(() => {});
  },

  login: async (username, password) => {
    try {
      const { data } = await api.post<{ token: string }>('/auth/login', {
        username,
        password,
      });
      setToken(data.token);
      set({ status: 'admin' });
      return true;
    } catch (error) {
      const message = isAxiosError(error)
        ? error.response?.data?.message
        : null;
      toast.error(
        typeof message === 'string' ? message : 'Không đăng nhập được',
      );
      return false;
    }
  },

  logout: () => {
    setToken(null);
    set({ status: 'guest' });
  },

  expire: () => {
    if (get().status !== 'admin') return;
    get().logout();
    toast.error('Phiên đăng nhập đã hết hạn, hãy đăng nhập lại', {
      id: 'session-expired',
    });
  },
}));

export const useIsAdmin = () =>
  useAuthStore((state) => state.status === 'admin');
