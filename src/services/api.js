const resolveApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }

  if (typeof window === 'undefined') {
    return '';
  }

  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost/shiny-backend/api';
  }

  // Sur GitHub Pages (hébergement statique uniquement), pas de backend PHP local
  if (host.endsWith('.github.io')) {
    return '';
  }

  // En hébergement en ligne PHP/MySQL standard sur le même domaine
  return `${window.location.origin}/shiny-backend/api`;
};

export const API_BASE_URL = resolveApiBaseUrl();

export const TOKEN_STORAGE_KEY = 'shiny_media_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function apiRequest(endpoint, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('BACKEND_UNAVAILABLE');
  }

  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers['X-Auth-Token'] = token;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('BACKEND_UNREACHABLE');
  }

  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('INVALID_BACKEND_RESPONSE');
  }

  if (response.status === 401 && token && !options.skipAuthEvent) {
    window.dispatchEvent(new CustomEvent('shiny:auth-expired'));
  }

  if (!response.ok) {
    const err = new Error(data.error || `Erreur HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (email, password) =>
    apiRequest('/auth.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'login', email, password }),
    }),
  logout: () =>
    apiRequest('/auth.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'logout' }),
    }),
  me: () => apiRequest('/auth.php', { method: 'GET' }),
  changePassword: (currentPassword, newPassword) =>
    apiRequest('/auth.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'change_password', currentPassword, newPassword }),
    }),
  changeEmail: (newEmail, currentPassword) =>
    apiRequest('/auth.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'change_email', newEmail, currentPassword }),
    }),
  requestPasswordReset: (email) =>
    apiRequest('/password_reset.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'request', email }),
    }),
  confirmPasswordReset: (email, code, newPassword) =>
    apiRequest('/password_reset.php', {
      method: 'POST',
      skipAuthEvent: true,
      body: JSON.stringify({ action: 'confirm', email, code, newPassword }),
    }),
};

export const articlesApi = {
  list: () => apiRequest('/articles.php', { method: 'GET' }),
  getById: (id) => apiRequest(`/articles.php?id=${encodeURIComponent(id)}`, { method: 'GET' }),
  create: (article) =>
    apiRequest('/articles.php', {
      method: 'POST',
      body: JSON.stringify(article),
    }),
  update: (id, fields) =>
    apiRequest(`/articles.php?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(fields),
    }),
  toggleStatus: (id) =>
    apiRequest(`/articles.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ toggleStatus: true }),
    }),
  remove: (id) =>
    apiRequest(`/articles.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  trackView: (id) =>
    apiRequest(`/articles.php?action=view&id=${encodeURIComponent(id)}`, {
      method: 'POST',
    }),
};

export const uploadApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/upload.php', {
      method: 'POST',
      body: formData,
    });
  },
};

export const messagesApi = {
  send: (payload) =>
    apiRequest('/messages.php', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  list: () => apiRequest('/messages.php', { method: 'GET' }),
  markRead: (id, isRead) =>
    apiRequest(`/messages.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ isRead }),
    }),
  remove: (id) =>
    apiRequest(`/messages.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const usersApi = {
  list: () => apiRequest('/users.php', { method: 'GET' }),
  create: (payload) =>
    apiRequest('/users.php', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateRole: (id, role) =>
    apiRequest(`/users.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  updateEmail: (id, email) =>
    apiRequest(`/users.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ email }),
    }),
  remove: (id) =>
    apiRequest(`/users.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const siteContentApi = {
  getAll: () => apiRequest('/site_content.php', { method: 'GET' }),
  saveSection: (section, content) =>
    apiRequest('/site_content.php', {
      method: 'PUT',
      body: JSON.stringify({ section, content }),
    }),
};

export const commentsApi = {
  listByArticle: (articleId) =>
    apiRequest(`/comments.php?article_id=${encodeURIComponent(articleId)}`, {
      method: 'GET',
    }),
  listAll: () => apiRequest('/comments.php', { method: 'GET' }),
  create: (payload) =>
    apiRequest('/comments.php', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id, status) =>
    apiRequest(`/comments.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  remove: (id) =>
    apiRequest(`/comments.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const categoriesApi = {
  list: () => apiRequest('/categories.php', { method: 'GET' }),
  create: (category) =>
    apiRequest('/categories.php', {
      method: 'POST',
      body: JSON.stringify(category),
    }),
  update: (id, fields) =>
    apiRequest(`/categories.php?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(fields),
    }),
  remove: (id) =>
    apiRequest(`/categories.php?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};

export const auditApi = {
  list: (limit = 50) => apiRequest(`/audit.php?limit=${encodeURIComponent(limit)}`, { method: 'GET' }),
  setRetention: (retentionMinutes) =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'set_retention', retentionMinutes }),
    }),
  archiveActive: () =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'archive_active' }),
    }),
  deleteLog: (id, permanent = false) =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'delete_log', id, permanent }),
    }),
  purgeArchivedLogs: () =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'purge_archived_logs' }),
    }),
  restoreLog: (id) =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'restore_log', id }),
    }),
  restoreAllLogs: () =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'restore_all_logs' }),
    }),
  restoreRecord: (id) =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'restore_record', id }),
    }),
  purgeRecord: (id) =>
    apiRequest('/audit.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'purge_record', id }),
    }),
};
