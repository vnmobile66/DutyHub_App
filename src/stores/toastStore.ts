import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

interface ToastState {
  toasts: ToastMessage[];
  show: (type: ToastType, message: string, description?: string) => void;
  hide: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (type, message, description) => {
    const id = Date.now().toString() + Math.random().toString();
    set((state) => ({
      toasts: [...state.toasts, { id, type, message, description }],
    }));

    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 4000);
  },
  hide: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

export const toast = {
  success: (msg: string, desc?: string) => useToastStore.getState().show('success', msg, desc),
  error: (msg: string, desc?: string) => useToastStore.getState().show('error', msg, desc),
  warning: (msg: string, desc?: string) => useToastStore.getState().show('warning', msg, desc),
  info: (msg: string, desc?: string) => useToastStore.getState().show('info', msg, desc),
};
