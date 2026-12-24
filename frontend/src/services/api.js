const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

let cachedCsrfToken = null;

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/')) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.error || 'Request failed. Please try again.');
      error.status = response.status;
      error.details = data.details || [];
      throw error;
    }
    return data;
  }

  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return response;
}

export async function fetchCsrfToken(forceRefresh = false) {
  if (cachedCsrfToken && !forceRefresh) {
    return cachedCsrfToken;
  }
  const res = await fetch(`${API_BASE_URL}/api/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
  });
  const data = await parseResponse(res);
  cachedCsrfToken = data.csrfToken;
  return cachedCsrfToken;
}

export function clearCsrfCache() {
  cachedCsrfToken = null;
}

async function requestWithCsrf(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const headers = new Headers(options.headers || {});

  if (isMutating) {
    const csrfToken = await fetchCsrfToken();
    headers.set('X-CSRF-Token', csrfToken);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  return parseResponse(res);
}

// Public API
export async function submitInquiry(payload) {
  const res = await fetch(`${API_BASE_URL}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function fetchProjects(category = 'All') {
  const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(`${API_BASE_URL}/api/projects${query}`, {
    method: 'GET',
  });
  return parseResponse(res);
}

// Auth API
export async function adminLogin(credentials) {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(credentials),
  });
  const data = await parseResponse(res);
  await fetchCsrfToken(true);
  return data;
}

export async function fetchCurrentAdmin() {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    credentials: 'include',
  });
  return parseResponse(res);
}

export async function adminLogout() {
  try {
    return await requestWithCsrf('/api/auth/logout', { method: 'POST' });
  } finally {
    clearCsrfCache();
  }
}

// Admin Inquiries API
export async function fetchInquiries(status = '') {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`${API_BASE_URL}/api/inquiries${query}`, {
    method: 'GET',
    credentials: 'include',
  });
  return parseResponse(res);
}

export async function updateInquiryReadStatus(id, isRead) {
  return requestWithCsrf(`/api/inquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_read: isRead }),
  });
}

export async function deleteInquiryById(id) {
  return requestWithCsrf(`/api/inquiries/${id}`, {
    method: 'DELETE',
  });
}

export async function downloadInquiriesCsv() {
  const res = await fetch(`${API_BASE_URL}/api/inquiries/export`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Failed to export inquiries CSV.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `milex-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Admin Projects API
export async function createProject(formData) {
  return requestWithCsrf('/api/projects', {
    method: 'POST',
    body: formData,
  });
}

export async function updateProject(id, formData) {
  return requestWithCsrf(`/api/projects/${id}`, {
    method: 'PUT',
    body: formData,
  });
}

export async function deleteProjectById(id) {
  return requestWithCsrf(`/api/projects/${id}`, {
    method: 'DELETE',
  });
}
