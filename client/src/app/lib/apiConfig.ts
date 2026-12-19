export const RAW_API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

/**
 * Normalized API base URL used by every client request.
 * Accepts:
 * - https://api.example.com/api
 * - https://api.example.com   (auto-appends /api)
 * - /api
 * - unset (local dev -> localhost, production -> deployed server)
 */
export const API_BASE_URL = RAW_API_BASE_URL
  ? isAbsoluteUrl(RAW_API_BASE_URL) && !/\/api$/i.test(RAW_API_BASE_URL)
    ? `${RAW_API_BASE_URL}/api`
    : RAW_API_BASE_URL
  : (import.meta.env.DEV ? 'http://localhost:8080/api' : 'https://njrkfitserver.vercel.app/api');

export const resolveApiUrl = (endpoint: string) => {
  if (isAbsoluteUrl(endpoint)) return endpoint;
  return `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
};
