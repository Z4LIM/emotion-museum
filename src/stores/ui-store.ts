import { create } from 'zustand';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UIStore {
  toasts: ToastMessage[];
  isPageLoading: boolean;
  
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  setPageLoading: (loading: boolean) => void;
}

let toastId = 0;

export const useUIStore = create<UIStore>((set) => ({
  toasts: [],
  isPageLoading: false,

  addToast: (message, type = 'info') => {
    const id = `toast-${++toastId}`;
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }]
    }));
    
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      }));
    }, 3000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }));
  },

  setPageLoading: (loading) => set({ isPageLoading: loading }),
}));
