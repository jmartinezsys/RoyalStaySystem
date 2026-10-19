// Logica del panel principal: verifica la API y lista los modulos.

const MODULES = [
  ['clientes', 'Gestion de clientes'],
  ['personal', 'Gestion de empleados'],
  ['seguridad', 'Usuarios, roles y autenticacion'],
  ['habitaciones', 'Gestion de habitaciones'],
  ['salones', 'Gestion de salones y eventos'],
  ['reservas', 'Reservas de alojamiento'],
  ['servicios', 'Servicios ofrecidos'],
  ['inventario', 'Productos en bodega'],
  ['mantenimiento', 'Solicitudes de mantenimiento'],
  ['facturacion', 'Facturas y cobros'],
  ['reportes', 'Consultas y reportes operativos'],
  ['auditoria', 'Registro de auditoria'],
  ['configuracion', 'Parametros del sistema'],
  ['compartido', 'Recursos compartidos'],
];

async function init() {
  const user = api.requireAuth();
  if (!user) return;

  const userBadge = document.getElementById('user-info');
  userBadge.textContent = `${user.username} (${user.cargo || user.role || 'usuario'})`;
  userBadge.className = 'badge badge-ok';

  try {
    const health = await api.health();
    api.setApiStatus(true);
    document.getElementById('health-output').textContent = JSON.stringify(health, null, 2);
  } catch (error) {
    api.setApiStatus(false);
    document.getElementById('health-output').textContent =
      `No se pudo contactar la API: ${error.message}\nInicia el backend con "npm run dev" en backend/.`;
  }

  const grid = document.getElementById('modules');
  MODULES.forEach(([modulo, descripcion]) => {
    const card = document.createElement('article');
    card.className = 'card';
    const demo = modulo === 'clientes' ? '<a href="./clientes.html">Abrir demo</a>' : '';
    card.innerHTML = `<h3>${modulo}</h3><p>${descripcion}</p><code>GET /api/${modulo}</code>${demo}`;
    grid.appendChild(card);
  });

  const logoutBtn = document.createElement('button');
  logoutBtn.textContent = 'Cerrar sesion';
  logoutBtn.style.marginTop = '1rem';
  logoutBtn.addEventListener('click', () => {
    api.auth.logout();
    window.location.href = 'login.html';
  });
  document.querySelector('.topbar').appendChild(logoutBtn);
}

document.addEventListener('DOMContentLoaded', init);