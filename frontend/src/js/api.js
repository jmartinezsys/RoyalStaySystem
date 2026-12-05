(() => {
  const configuredBase = document.querySelector('meta[name="api-base"]')?.content?.trim();
  const base = (window.__API_BASE__ || configuredBase || `${location.origin}/api`).replace(/\/$/, '');
  const tokenKey = 'royalstay_token';
  const userKey = 'royalstay_user';

  async function request(path, options = {}) {
    const headers = { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
    const token = sessionStorage.getItem(tokenKey);
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${base}${path}`, { ...options, headers });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401) {
      sessionStorage.removeItem(tokenKey);
      sessionStorage.removeItem(userKey);
      window.dispatchEvent(new Event('royalstay:unauthorized'));
    }
    if (!response.ok) throw new Error(body.message || `Error HTTP ${response.status}`);
    return body;
  }

  const queryString = (params) => {
    const query = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') query.set(key, value);
    });
    return query.size ? `?${query}` : '';
  };

  window.api = {
    request,
    async login(username, password) {
      const result = await request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      sessionStorage.setItem(tokenKey, result.data.token);
      sessionStorage.setItem(userKey, JSON.stringify(result.data.user));
      return result.data.user;
    },
    logout() { sessionStorage.removeItem(tokenKey); sessionStorage.removeItem(userKey); },
    user() { try { return JSON.parse(sessionStorage.getItem(userKey) || 'null'); } catch { return null; } },
    async list(resource, params = {}) { return request(`/${resource}${queryString(params)}`); },
    async get(resource, id) { return request(`/${resource}/${encodeURIComponent(id)}`); },
    async create(resource, data) { return request(`/${resource}`, { method: 'POST', body: JSON.stringify(data) }); },
    async update(resource, id, data) { return request(`/${resource}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }); },
    async remove(resource, id) { return request(`/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' }); },
    async catalogs() { return (await request('/catalogos')).data; },
    async rolePermissions(id) { return (await request(`/seguridad/roles/${id}/permisos`)).data; },
    async cargoRoles() { return (await request('/seguridad/cargos-roles')).data; },
    async availability(entrada, salida) { return request(`/reservas/disponibilidad${queryString({ entrada, salida })}`); },
    async salonAvailability(entrada, salida) { return request(`/reservas/disponibilidad-salones${queryString({ entrada, salida })}`); },
    async checkin(id) { return request(`/reservas/${id}/checkin`, { method: 'POST', body: '{}' }); },
    async checkout(id) { return request(`/reservas/${id}/checkout`, { method: 'POST', body: '{}' }); },
    async invoice(id_reserva, metodo_pago) { return request('/facturacion', { method: 'POST', body: JSON.stringify({ id_reserva, metodo_pago }) }); },
    async inventoryMovement(id_producto, tipo, cantidad) { return request('/inventario/movimientos', { method: 'POST', body: JSON.stringify({ id_producto, tipo, cantidad }) }); },
    async dashboard() { return (await request('/dashboard')).data; },
    async health() { return request('/health'); },
  };
})();
