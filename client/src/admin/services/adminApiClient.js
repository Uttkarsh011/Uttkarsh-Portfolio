import { getAdminAccessToken } from './adminAuthService';

function resolveApiBaseUrl() {
  const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').trim();
  const withoutTrailing = rawBase.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api') ? withoutTrailing : `${withoutTrailing}/api`;
}

const API_BASE_URL = resolveApiBaseUrl();

export async function adminRequest(path, { method = 'GET', body, timeoutMs = 12000 } = {}) {
  const token = await getAdminAccessToken();
  if (!token) {
    const err = new Error('Your admin session has expired. Please sign in again.');
    err.status = 401;
    throw err;
  }

  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  try {
    const response = await fetch(`${API_BASE_URL}/admin${normalizedPath}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${token}`,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok || payload?.success === false) {
      const err = new Error(payload?.message || `Request failed with status ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return payload?.data ?? null;
  } catch (error) {
    if (error?.name === 'AbortError') {
      const err = new Error('Request timed out. Please try again.');
      err.status = 408;
      throw err;
    }
    throw error;
  } finally {
    window.clearTimeout(timerId);
  }
}

export const adminApi = {
  getOverview: () => adminRequest('/overview'),
  getProfile: () => adminRequest('/profile'),
  updateProfile: (data) => adminRequest('/profile', { method: 'PUT', body: data }),
  getResume: () => adminRequest('/resume'),
  updateResume: (data) => adminRequest('/resume', { method: 'PUT', body: data }),
  listSiteSettings: () => adminRequest('/site-settings'),
  updateSiteSetting: (key, data) =>
    adminRequest(`/site-settings/${encodeURIComponent(key)}`, { method: 'PUT', body: data }),
  listResource: (resource) => adminRequest(`/${resource}`),
  createResource: (resource, data) => adminRequest(`/${resource}`, { method: 'POST', body: data }),
  updateResource: (resource, id, data) =>
    adminRequest(`/${resource}/${encodeURIComponent(id)}`, { method: 'PUT', body: data }),
  togglePublish: (resource, id, published) =>
    adminRequest(`/${resource}/${encodeURIComponent(id)}/publish`, {
      method: 'PATCH',
      body: { published },
    }),
  deleteResource: (resource, id) =>
    adminRequest(`/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listProjectImages: (projectId) =>
    adminRequest(`/projects/${encodeURIComponent(projectId)}/images`),
  addProjectImage: (projectId, data) =>
    adminRequest(`/projects/${encodeURIComponent(projectId)}/images`, {
      method: 'POST',
      body: data,
    }),
  deleteProjectImage: (projectId, imageId) =>
    adminRequest(
      `/projects/${encodeURIComponent(projectId)}/images/${encodeURIComponent(imageId)}`,
      { method: 'DELETE' }
    ),
};
