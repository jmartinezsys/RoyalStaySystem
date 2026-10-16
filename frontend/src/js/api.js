// Cliente HTTP base para la API de RoyalStaySystem.
// Sin dependencias: usa fetch del navegador.

const API_BASE_URL = 'http://localhost:3000/api';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.message || `Error HTTP ${response.status}`);
  }
  return body;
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
    const response = await fetch('http://localhost:3000/');
    return response.json();
  },
};

function setApiStatus(ok) {
  const badge = document.getElementById('api-status');
  if (!badge) return;
  badge.textContent = ok ? 'API en linea' : 'API no disponible';
  badge.className = ok ? 'badge badge-ok' : 'badge badge-error';
}
