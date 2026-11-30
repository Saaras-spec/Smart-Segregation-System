const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

/**
 * Reusable fetch wrapper for calling the Express REST API.
 * Automatically attaches JSON headers (unless sending FormData) and Authorization token.
 */
export async function apiRequest(endpoint, options = {}) {
  const { token, headers = {}, ...rest } = options;
  const isFormData =
    typeof FormData !== 'undefined' && rest.body instanceof FormData;

  const config = {
    ...rest,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export { API_BASE_URL, BACKEND_ORIGIN };
