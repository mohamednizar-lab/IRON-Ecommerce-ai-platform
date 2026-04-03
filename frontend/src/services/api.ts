import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => {
    const payload = response.data;

    if (payload && typeof payload === 'object' && 'data' in payload) {
      return { ...response, data: payload.data };
    }

    return response;
  },
  (error) => {
    const requestUrl = String(error.config?.url || '');
    const silentAuthPaths = ['/Auth/login', '/Auth/register', '/Auth/session', '/Auth/logout'];
    const shouldBroadcastUnauthorized =
      error.response?.status === 401 &&
      !silentAuthPaths.some((path) => requestUrl.includes(path));

    if (shouldBroadcastUnauthorized && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('irona:unauthorized'));
    }

    return Promise.reject(error);
  }
);
