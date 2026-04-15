const BASE = import.meta.env.VITE_API_URL;

export const apiFetch = async (path, options = {}, token = null) => {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(`${BASE}${path}`, { ...options, headers, credentials: 'include' });
  return r;
};
