// Demo del modulo clientes: lista y crea registros via la API.

async function loadClientes() {
  const output = document.getElementById('clientes-output');
  try {
    const result = await api.list('clientes');
    setApiStatus(true);
    output.textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    setApiStatus(false);
    output.textContent = `Error: ${error.message}`;
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData.entries());
  data.id_tipo_documento = Number(data.id_tipo_documento);
  try {
    await api.create('clientes', data);
    event.target.reset();
    await loadClientes();
  } catch (error) {
    alert(`No se pudo guardar: ${error.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadClientes();
  document.getElementById('reload').addEventListener('click', loadClientes);
  document.getElementById('cliente-form').addEventListener('submit', handleSubmit);
});
