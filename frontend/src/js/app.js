const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const money = (value) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 2 }).format(Number(value || 0));
const resources = {
  dashboard: { title: 'Resumen', permission: 'authenticated' },
  clientes: { title: 'Clientes', pk: 'id_cliente', fields: [['id_tipo_documento','Tipo documento','catalog','documentos','id_tipo_documento','nombre'],['numero_documento','Número de documento','text'],['nombres_c','Nombres','text'],['apellidos_c','Apellidos','text'],['sexo_c','Tipo de persona','select',['M','F','E']],['telefono_c','Teléfono','tel'],['email_c','Correo','email'],['direccion_c','Dirección','text'],['nacionalidad','Nacionalidad','text']] },
  habitaciones: { title: 'Habitaciones', pk: 'id_habitacion', fields: [['id_habitacion','Número','number'],['tipo','Tipo','text'],['capacidad','Capacidad','number'],['estado','Estado','select',['Disponible','En mantenimiento']],['descripcion','Descripción','text']] },
  salones: { title: 'Salones', pk: 'id_salon', fields: [['id_salon','Número','number'],['capacidad','Capacidad','number'],['estado','Estado','select',['Disponible','En mantenimiento']],['descripcion','Descripción','text']] },
  reservas: { title: 'Reservas', pk: 'id_reserva', fields: [['id_cliente','Cliente','related','clientes','id_cliente','nombres_c','apellidos_c'],['fecha_entrada','Entrada','datetime-local'],['fecha_salida','Salida','datetime-local'],['habitaciones','Habitaciones (opcional)','rooms'],['precio_noche','Precio por noche (COP)','number'],['salones','Salones (opcional)','salons'],['salon_inicio','Inicio del evento (opcional)','datetime-local'],['salon_fin','Fin del evento (opcional)','datetime-local'],['precio_hora','Precio por hora de salón (COP)','number']] },
  servicios: { title: 'Servicios', pk: 'id_servicio', fields: [['id_categoria','Categoría','catalog','categoriasServicio','id_categoria','nombre'],['nombre','Nombre','text'],['precio','Precio (COP)','number'],['descripcion','Descripción','text']] },
  inventario: { title: 'Inventario', pk: 'id_producto', fields: [['id_categoria','Categoría','catalog','categoriasProducto','id_categoria','nombre'],['nombre','Nombre','text'],['stock','Stock actual','readonly'],['precio_unitario','Precio unitario (COP)','number']] },
  facturacion: { title: 'Facturación', pk: 'id_factura', fields: [['id_reserva','Reserva','number'],['fecha_emision','Fecha','date'],['subtotal','Subtotal','money'],['impuestos','Impuestos','money'],['total','Total','money'],['metodo_pago','Método de pago','text']] },
  personal: { title: 'Personal', pk: 'id_empleado', fields: [['nombres_e','Nombres','text'],['apellidos_e','Apellidos','text'],['sexo_e','Sexo','select',['M','F']],['telefono_e','Teléfono','tel'],['email_e','Correo','email'],['id_cargo','Cargo','catalog','cargos','id_cargo','nombre'],['salario','Salario (COP)','number'],['fecha_contratacion','Fecha de contratación','date']] },
  seguridad: { title: 'Usuarios', pk: 'id_usuario', fields: [['id_empleado','Empleado','related','personal','id_empleado','nombres_e','apellidos_e'],['username','Usuario','text'],['password','Contraseña (mínimo 12 caracteres)','password']] },
  roles: { title: 'Roles y permisos', special: true },
  mantenimiento: { title: 'Mantenimiento', pk: 'id_mantenimiento', fields: [['id_habitacion','Habitación (opcional)','relatedOptional','habitaciones','id_habitacion','id_habitacion'],['id_salon','Salón (opcional)','relatedOptional','salones','id_salon','id_salon'],['id_tipo','Tipo','catalog','tiposMantenimiento','id_tipo','nombre'],['id_empleado','Responsable','related','personal','id_empleado','nombres_e','apellidos_e'],['descripcion','Descripción','text'],['fecha_reporte','Fecha de reporte','date'],['fecha_solucion','Fecha de solución','datetime-local'],['estado','Estado','select',['Pendiente','En mantenimiento','Finalizado']]] },
  reportes: { title: 'Reportes', readonly: true },
  auditoria: { title: 'Auditoría', readonly: true },
  configuracion: { title: 'Configuración', readonly: true },
};

let currentPage = 1;
let currentResource = 'dashboard';
let catalogs = {};
let cache = {};

function toast(message, error = false) {
  const node = $('#toast');
  node.textContent = message;
  node.className = `toast visible${error ? ' error' : ''}`;
  window.setTimeout(() => { node.className = 'toast'; }, 3500);
}

function can(resource, action = 'read') {
  return (api.user()?.permissions || []).includes(`${resource}:${action}`);
}

function showLogin() {
  $('#login').hidden = false;
  $('#application').hidden = true;
  $('#login-error').textContent = '';
}

async function init() {
  if (!api.user()) return showLogin();
  $('#login').hidden = true;
  $('#application').hidden = false;
  $('#user').textContent = api.user().name || api.user().username;
  try {
    catalogs = await api.catalogs();
    const health = await api.health();
    $('#api-status').textContent = health.data.estado;
    $('#api-status').className = 'badge ok';
  } catch (error) {
    if (error.message.includes('Token')) return showLogin();
    $('#api-status').textContent = 'API no disponible';
    $('#api-status').className = 'badge error';
    toast(error.message, true);
  }
  renderNavigation();
  await render();
}

function renderNavigation() {
  const labels = { dashboard: 'Resumen', clientes: 'Clientes', reservas: 'Reservas', habitaciones: 'Habitaciones', salones: 'Salones', servicios: 'Servicios', inventario: 'Inventario', mantenimiento: 'Mantenimiento', facturacion: 'Facturación', personal: 'Personal', seguridad: 'Usuarios', reportes: 'Reportes', auditoria: 'Auditoría', configuracion: 'Configuración' };
  labels.roles = 'Roles y permisos';
  $('#navigation').innerHTML = Object.entries(labels).filter(([key]) => key === 'dashboard' || (key === 'roles' ? can('seguridad') : can(key))).map(([key, label]) =>
    `<button class="nav-item${currentResource === key ? ' active' : ''}" data-resource="${key}">${escapeHtml(label)}</button>`).join('');
}

function fieldControl(field, value, record, options = {}) {
  const [key, label, type, source, idField, ...labelFields] = field;
  const required = !(record && key === 'password') && !['telefono_c','email_c','nacionalidad','fecha_solucion','id_habitacion','id_salon','salon_inicio','salon_fin','precio_hora','precio_noche'].includes(key);
  const name = `name="${escapeHtml(key)}" ${required ? 'required' : ''}`;
  if (type === 'money' || type === 'related' || type === 'catalog' || type === 'relatedOptional' || type === 'rooms' || type === 'salons') {
    let data = [];
    if (type === 'catalog') data = catalogs[source] || [];
    if (type === 'related' || type === 'relatedOptional') data = cache[source] || [];
    if (type === 'rooms') data = options.availableRooms || [];
    if (type === 'salons') data = options.availableSalons || [];
    if (type === 'money') return `<label>${escapeHtml(label)}<output>${money(value)}</output></label>`;
    const allowEmpty = type === 'relatedOptional';
    const optionsHtml = data.map((item) => {
      const id = item[idField];
      const text = labelFields.map((part) => item[part]).filter(Boolean).join(' ') || item.nombre || id;
      const selected = type === 'rooms' ? (record?.habitaciones || '').toString().split(',').includes(String(id)) : String(id) === String(value ?? '');
      return `<option value="${escapeHtml(id)}"${selected ? ' selected' : ''}>${escapeHtml(text)}</option>`;
    }).join('');
    if (type === 'rooms' || type === 'salons') return `<label>${escapeHtml(label)}<select name="${escapeHtml(key)}" multiple size="4">${optionsHtml}</select><small>Selecciona cero o más; se comprueba el horario al guardar.</small></label>`;
    return `<label>${escapeHtml(label)}<select ${name}>${allowEmpty ? '<option value="">Sin asignar</option>' : ''}${optionsHtml}</select></label>`;
  }
  if (type === 'readonly') return `<label>${escapeHtml(label)}<output>${escapeHtml(value ?? '0')}</output></label>`;
  if (type === 'select') return `<label>${escapeHtml(label)}<select ${name}>${source.map((item) => `<option value="${escapeHtml(item)}"${item === value ? ' selected' : ''}>${escapeHtml(item)}</option>`).join('')}</select></label>`;
  const inputType = type === 'datetime-local' && value ? String(value).replace(' ', 'T').slice(0, 16) : value;
  const minLength = type === 'password' ? 'minlength="12"' : '';
  return `<label>${escapeHtml(label)}<input ${name} type="${escapeHtml(type)}" value="${escapeHtml(inputType)}" ${minLength} ${type === 'number' ? 'step="0.01" min="0"' : ''}></label>`;
}

async function ensureRelated(resource) {
  if (!cache[resource]) {
    const result = await api.list(resource, { limit: 200 });
    cache[resource] = result.data || [];
  }
}

async function openForm(resource, record = null) {
  const spec = resources[resource];
  await Promise.all(spec.fields.filter((field) => ['related','relatedOptional'].includes(field[2])).map((field) => ensureRelated(field[3])));
  let availableRooms = [];
  let availableSalons = [];
  if (resource === 'reservas') {
    const from = record?.fecha_entrada?.replace(' ', 'T').slice(0,16) || '';
    const to = record?.fecha_salida?.replace(' ', 'T').slice(0,16) || '';
    if (from && to) {
      const [rooms, salons] = await Promise.all([api.availability(from, to), api.salonAvailability(from, to)]);
      availableRooms = rooms.data;
      availableSalons = salons.data;
    }
  }
  $('#dialog-content').innerHTML = `<h2>${record ? 'Editar' : 'Nuevo'} ${escapeHtml(spec.title)}</h2><form id="record-form" class="form-grid">${spec.fields.map((field) => fieldControl(field, record?.[field[0]], record, { availableRooms, availableSalons })).join('')}<div class="form-actions"><button type="button" class="button" id="cancel-form">Cancelar</button><button class="button primary" type="submit">Guardar</button></div></form>`;
  $('#dialog').showModal();
  $('#cancel-form').onclick = () => $('#dialog').close();
  const form = $('#record-form');
  if (resource === 'reservas') {
    for (const key of ['fecha_entrada','fecha_salida','salon_inicio','salon_fin']) form.elements[key].addEventListener('change', async () => {
      const from = form.elements.fecha_entrada.value, to = form.elements.fecha_salida.value;
      if (!from || !to || to <= from) return;
      try {
        const salonFrom = form.elements.salon_inicio.value || from;
        const salonTo = form.elements.salon_fin.value || to;
        const [roomResult, salonResult] = await Promise.all([api.availability(from, to), api.salonAvailability(salonFrom, salonTo)]);
        const rooms = roomResult.data;
        const salons = salonResult.data;
        const old = new Set(Array.from(form.elements.habitaciones.selectedOptions).map((option) => option.value));
        form.elements.habitaciones.innerHTML = rooms.map((room) => `<option value="${room.id_habitacion}"${old.has(String(room.id_habitacion)) ? ' selected' : ''}>${room.id_habitacion} · ${escapeHtml(room.tipo)} · ${room.estado}</option>`).join('');
        const oldSalons = new Set(Array.from(form.elements.salones.selectedOptions).map((option) => option.value));
        form.elements.salones.innerHTML = salons.map((salon) => `<option value="${salon.id_salon}"${oldSalons.has(String(salon.id_salon)) ? ' selected' : ''}>${salon.id_salon} · ${salon.capacidad} personas</option>`).join('');
      } catch (error) { toast(error.message, true); }
    });
  }
  form.onsubmit = async (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form).entries());
    if (resource === 'reservas') {
      values.habitaciones = Array.from(form.elements.habitaciones.selectedOptions).map((option) => ({ id_habitacion: Number(option.value), precio_noche: Number(values.precio_noche) }));
      values.salones = Array.from(form.elements.salones.selectedOptions).map((option) => ({ id_salon: Number(option.value), tiempo_entrada: values.salon_inicio, tiempo_salida: values.salon_fin, precio_hora: Number(values.precio_hora) }));
      delete values.precio_noche;
      delete values.precio_hora;
      delete values.salon_inicio;
      delete values.salon_fin;
    }
    for (const field of spec.fields) {
      if (field[2] === 'relatedOptional' && values[field[0]] === '') values[field[0]] = null;
      else if (['number','catalog','related','relatedOptional'].includes(field[2]) && values[field[0]] !== '') values[field[0]] = Number(values[field[0]]);
    }
    try {
      record ? await api.update(resource, record[spec.pk], values) : await api.create(resource, values);
      $('#dialog').close();
      cache = {};
      toast(record ? 'Registro actualizado' : 'Registro creado');
      await render();
    } catch (error) { toast(error.message, true); }
  };
}

async function renderDashboard() {
  const data = await api.dashboard();
  const metrics = [['Clientes', data.clientes],['Habitaciones', data.habitaciones],['Ocupación', `${data.ocupacion}%`],['Reservas activas', data.reservas_activas],['Mantenimientos pendientes', data.mantenimientos_pendientes]];
  if (data.ingresos_facturados !== undefined) metrics.splice(4, 0, ['Ingresos facturados', money(data.ingresos_facturados)]);
  $('#content').innerHTML = `<h1>Resumen del hotel</h1><div class="cards">${metrics.map(([label,value]) => `<article class="card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`).join('')}</div><section class="card"><h2>Habitaciones por estado</h2>${(data.habitaciones_por_estado || []).map((row) => `<p>${escapeHtml(row.estado)}: <b>${escapeHtml(row.total)}</b></p>`).join('')}</section>`;
}

async function renderRoles() {
  if (!can('seguridad','update')) throw new Error('Solo gerencia puede administrar roles y permisos');
  const [roleResult, cargoRows] = await Promise.all([api.list('seguridad/roles'), api.cargoRoles()]);
  const roleRows = roleResult.data || [];
  const permissions = await Promise.all(roleRows.map((role) => api.rolePermissions(role.id_rol)));
  $('#content').innerHTML = `<div class="page-heading"><div><h1>Roles y permisos</h1><p>Los cambios de permisos se aplican cuando el usuario vuelve a iniciar sesión.</p></div></div>
    <div class="role-grid">${roleRows.map((role, index) => {
      const rows = permissions[index];
      const groups = [...new Set(rows.map((permission) => permission.recurso))];
      return `<section class="card"><h2>${escapeHtml(role.nombre)}</h2><p>${escapeHtml(role.descripcion || '')}</p><form data-role="${role.id_rol}">${groups.map((resource) => `<fieldset><legend>${escapeHtml(resource)}</legend>${rows.filter((permission) => permission.recurso === resource).map((permission) => `<label class="check"><input type="checkbox" name="permiso" value="${permission.id_permiso}"${permission.asignado ? ' checked' : ''}>${escapeHtml(permission.accion)}</label>`).join('')}</fieldset>`).join('')}<button class="button primary">Guardar permisos</button></form></section>`;
    }).join('')}</div>
    <section class="card cargo-role"><h2>Roles asignados a cargos</h2><p>Los empleados heredan los permisos de su cargo al iniciar sesión.</p>${cargoRows.map((cargo) => `<form data-cargo="${cargo.id_cargo}" class="cargo-row"><strong>${escapeHtml(cargo.nombre)}</strong><select name="roles" multiple size="${Math.min(roleRows.length,5)}">${roleRows.map((role) => `<option value="${role.id_rol}"${cargo.roles.some((item) => item.id_rol === role.id_rol) ? ' selected' : ''}>${escapeHtml(role.nombre)}</option>`).join('')}</select><button class="button">Guardar cargo</button></form>`).join('')}</section>`;
  $('#content').querySelectorAll('form[data-role]').forEach((form) => form.onsubmit = async (event) => {
    event.preventDefault();
    const permisos = Array.from(form.querySelectorAll('input[name="permiso"]:checked')).map((input) => Number(input.value));
    try { await api.request(`/seguridad/roles/${form.dataset.role}/permisos`, { method: 'PUT', body: JSON.stringify({ permisos }) }); toast('Permisos actualizados'); }
    catch (error) { toast(error.message, true); }
  });
  $('#content').querySelectorAll('form[data-cargo]').forEach((form) => form.onsubmit = async (event) => {
    event.preventDefault();
    const roles = Array.from(form.elements.roles.selectedOptions).map((option) => Number(option.value));
    try { await api.request(`/seguridad/cargos/${form.dataset.cargo}/roles`, { method: 'PUT', body: JSON.stringify({ roles }) }); toast('Roles del cargo actualizados; los empleados deben iniciar sesión de nuevo'); }
    catch (error) { toast(error.message, true); }
  });
}

async function renderTable(resource) {
  const spec = resources[resource];
  if (!can(resource, 'read')) throw new Error('No tienes permiso para consultar este módulo');
  const [result] = await Promise.all([api.list(resource, { page: currentPage, limit: 50 }),
    resource === 'seguridad' ? ensureRelated('personal') : Promise.resolve()]);
  const rows = result.data || [];
  const fields = spec.fields.filter((field) => field[2] !== 'password');
  const actions = (row) => {
    const edit = resource !== 'reservas' && resource !== 'seguridad' && can(resource, 'update') ? `<button class="button small" data-action="edit" data-id="${escapeHtml(row[spec.pk])}">Editar</button>` : '';
    const remove = resource !== 'reservas' && resource !== 'seguridad' && can(resource, 'delete') ? `<button class="button small danger" data-action="delete" data-id="${escapeHtml(row[spec.pk])}">Eliminar</button>` : '';
    const stay = resource === 'reservas' && row.estado === 'Confirmada' && can('reservas','create') ? `<button class="button small" data-action="checkin" data-id="${row.id_reserva}">Check-in</button>` : '';
    const checkout = resource === 'reservas' && row.estado === 'En proceso' && can('reservas','create') ? `<button class="button small" data-action="checkout" data-id="${row.id_reserva}">Check-out</button>` : '';
    const invoice = resource === 'reservas' && row.estado === 'Terminada' && can('facturacion','create') ? `<button class="button small" data-action="invoice" data-id="${row.id_reserva}">Facturar</button>` : '';
    const movement = resource === 'inventario' && can('inventario','create') ? `<button class="button small" data-action="movement" data-id="${row.id_producto}">Movimiento</button>` : '';
    const cancel = resource === 'reservas' && ['Pendiente','Confirmada'].includes(row.estado) && can('reservas','create') ? `<button class="button small danger" data-action="cancel" data-id="${row.id_reserva}">Cancelar</button>` : '';
    return `${edit}${remove}${stay}${checkout}${invoice}${cancel}${movement}`;
  };
  $('#content').innerHTML = `<div class="page-heading"><div><h1>${escapeHtml(spec.title)}</h1><p>Datos guardados en la base de datos del hotel.</p></div>${!spec.readonly && can(resource,'create') ? '<button class="button primary" id="new-record">Nuevo</button>' : ''}</div>
    <div class="toolbar"><input id="search" type="search" placeholder="Buscar en esta página"><span>${result.meta?.total ?? rows.length} registros</span></div>
    <div class="table-wrap"><table><thead><tr>${fields.map((field) => `<th>${escapeHtml(field[1])}</th>`).join('')}<th>Acciones</th></tr></thead><tbody>${rows.map((row) => `<tr data-row="${escapeHtml(row[spec.pk])}">${fields.map((field) => `<td>${escapeHtml(field[2] === 'money' ? money(row[field[0]]) : row[field[0]])}</td>`).join('')}<td class="actions">${actions(row)}</td></tr>`).join('') || `<tr><td colspan="${fields.length + 1}" class="empty">No hay registros en esta página.</td></tr>`}</tbody></table></div>
    <div class="pagination"><button class="button" id="previous" ${currentPage <= 1 ? 'disabled' : ''}>Anterior</button><span>Página ${currentPage}</span><button class="button" id="next" ${rows.length < 50 ? 'disabled' : ''}>Siguiente</button></div>`;
  if ($('#new-record')) $('#new-record').onclick = () => openForm(resource);
  $('#previous').onclick = async () => { currentPage = Math.max(1, currentPage - 1); await render(); };
  $('#next').onclick = async () => { currentPage += 1; await render(); };
  $('#search').oninput = (event) => {
    const term = event.target.value.toLowerCase();
    document.querySelectorAll('tbody tr[data-row]').forEach((row) => { row.hidden = !row.textContent.toLowerCase().includes(term); });
  };
  $('#content').onclick = async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const id = button.dataset.id;
    try {
      if (button.dataset.action === 'delete' && confirm('¿Eliminar este registro?')) await api.remove(resource, id);
      if (button.dataset.action === 'edit') await openForm(resource, rows.find((row) => String(row[spec.pk]) === id));
      if (button.dataset.action === 'checkin') await api.checkin(id);
      if (button.dataset.action === 'checkout') await api.checkout(id);
      if (button.dataset.action === 'invoice') {
        const method = prompt('Método de pago: Efectivo, Tarjeta crédito, Tarjeta débito o Transferencia');
        if (method) await api.invoice(id, method);
      }
      if (button.dataset.action === 'cancel' && confirm('¿Cancelar esta reserva?')) await api.request(`/reservas/${id}/cancel`, { method: 'POST', body: '{}' });
      if (button.dataset.action === 'movement') {
        const type = prompt('Tipo de movimiento: Entrada o Salida');
        const quantity = Number(prompt('Cantidad entera positiva'));
        if (type && Number.isInteger(quantity) && quantity > 0) await api.inventoryMovement(id, type, quantity);
      }
      if (['delete','checkin','checkout','invoice','cancel','movement'].includes(button.dataset.action)) { cache = {}; toast('Operación completada'); await render(); }
    } catch (error) { toast(error.message, true); }
  };
}

async function render() {
  renderNavigation();
  currentResource = location.hash.replace(/^#\/?/, '') || 'dashboard';
  const spec = resources[currentResource];
  if (!spec) { currentResource = 'dashboard'; location.hash = '#/dashboard'; }
  try {
    if (currentResource === 'dashboard') await renderDashboard();
    else if (currentResource === 'reportes') await renderDashboard();
    else if (currentResource === 'roles') await renderRoles();
    else if (currentResource === 'configuracion') {
      const result = await api.list('configuracion');
      const rate = result.data.find((item) => item.clave === 'impuesto_porcentaje')?.valor ?? '0';
      $('#content').innerHTML = `<h1>Configuración del hotel</h1><form id="tax-form" class="card config-form"><label>Tasa de impuesto (%)<input name="rate" type="number" min="0" max="100" step="0.01" value="${escapeHtml(rate)}" required></label><button class="button primary">Guardar</button></form>`;
      $('#tax-form').onsubmit = async (event) => { event.preventDefault(); try { await api.update('configuracion','impuesto_porcentaje',{valor:event.target.rate.value}); toast('Tasa guardada'); } catch(error) { toast(error.message,true); } };
    } else await renderTable(currentResource);
  } catch (error) { $('#content').innerHTML = `<section class="card error-panel">${escapeHtml(error.message)}</section>`; }
}

document.addEventListener('DOMContentLoaded', () => {
  $('#login-form').onsubmit = async (event) => {
    event.preventDefault();
    try { await api.login(event.target.username.value, event.target.password.value); location.hash = '#/dashboard'; await init(); }
    catch (error) { $('#login-error').textContent = error.message; }
  };
  $('#logout').onclick = () => { api.logout(); showLogin(); };
  $('#navigation').onclick = (event) => {
    const button = event.target.closest('[data-resource]');
    if (!button) return;
    currentPage = 1;
    currentResource = button.dataset.resource;
    location.hash = `#/${currentResource}`;
    render();
  };
  window.addEventListener('hashchange', render);
  window.addEventListener('royalstay:unauthorized', showLogin);
  init();
});
