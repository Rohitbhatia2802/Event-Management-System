import axios from 'axios';

// Token getter is injected from auth store to avoid circular dependency
let getToken: (() => string | null) | null = null;
export const configureAuthTokenGetter = (fn: () => string | null) => { getToken = fn; };

const http = axios.create({
  baseURL: '/api'
});

http.interceptors.request.use((config) => {
  const token = getToken ? getToken() : null;
  if (token) {
    if (!config.headers) config.headers = {} as any;
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

export default http;
