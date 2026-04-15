import { create } from 'zustand';

const API = import.meta.env.VITE_API_URL;

export const useAuthStore = create((set, get) => ({
  user:        null,
  accessToken: null,
  loading:     false,
  error:       null,

  _setToken: (token) => {
    set({ accessToken: token });
    // Schedule silent refresh 1 minute before expiry (tokens are 15 min)
    setTimeout(() => get().refresh(), 14 * 60 * 1000);
  },

  register: async (email, password, name) => {
    set({ loading: true, error: null });
    const r = await fetch(`${API}/api/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    const d = await r.json();
    set({ loading: false, error: r.ok ? null : d.error });
    return r.ok;
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    const r = await fetch(`${API}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', // send/receive cookies
      body: JSON.stringify({ email, password }),
    });
    const d = await r.json();
    if (r.ok) {
      set({ user: d.user, loading: false });
      get()._setToken(d.accessToken);
    } else {
      set({ loading: false, error: d.error });
    }
    return r.ok;
  },

  refresh: async () => {
    const r = await fetch(`${API}/api/auth/refresh`, {
      method: 'POST', credentials: 'include',
    });
    if (r.ok) {
      const d = await r.json();
      get()._setToken(d.accessToken);
    } else {
      set({ user: null, accessToken: null });
    }
  },

  logout: async () => {
    await fetch(`${API}/api/auth/logout`, {
      method: 'POST', credentials: 'include',
      headers: { Authorization: `Bearer ${get().accessToken}` },
    });
    set({ user: null, accessToken: null });
  },
}));
