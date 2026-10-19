// Cliente HTTP base para la API de RoyalStaySystem.
// Sin dependencias: usa fetch del navegador.
// La URL base se puede configurar via window.__API_BASE__ o localStorage.

function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    if (window.__API_BASE__) return window.__API_BASE__.replace(/\/$/, '');
    const stored = localStorage.getItem('api_base_url');
    if (stored) return stored.replace(/\/$/, '');
  }
  return 'http://localhost:3000/api';
}

function getAuthToken() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
}

async function apiRequest(path, options = {}) {
  const baseUrl = getApiBaseUrl();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    headers,
    ...options,
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      clearAuth();
      if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/login.html')) {
        window.location.href = 'login.html';
      }
    }
    throw new Error(body.message || `Error HTTP ${response.status}`);
  }
  return body;
}

function setAuth(token, user) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
  }
}

function clearAuth() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }
}

function getCurrentUser() {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('auth_user');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
  }
  return null;
}

function setApiStatus(ok) {
  const badge = document.getElementById('api-status');
  if (!badge) return;
  badge.textContent = ok ? 'API en linea' : 'API no disponible';
  badge.className = ok ? 'badge badge-ok' : 'badge badge-error';
}

function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/login.html')) {
      window.location.href = 'login.html';
    }
    return null;
  }
  return user;
}

const api = {
  list: (modulo) => apiRequest(`/${modulo}`),
  get: (modulo, id) => apiRequest(`/${modulo}/${id}`),
  create: (modulo, data) =>
    apiRequest(`/${modulo}`, { method: 'POST', body: JSON.stringify(data) }),
  update: (modulo, id, data) =>
    apiRequest(`/${modulo}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (modulo, id) => apiRequest(`/${modulo}/${id}`, { method: 'DELETE' }),
  health: async () => {
    const baseUrl = getApiBaseUrl().replace(/\/api$/, '');
    const response = await fetch(`${baseUrl}/`);
    return response.json();
  },
  auth: {
    login: async (username, password) => {
      const baseUrl = getApiBaseUrl().replace(/\/api$/, '');
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(body.message || 'Credenciales invalidas');
      }
      return body;
    },
    logout: () => clearAuth(),
    me: () => getCurrentUser(),
  },
};