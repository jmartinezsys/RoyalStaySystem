const request = require('supertest');
const app = require('../../app');

describe('API RoyalStaySystem', () => {
  it('expone una comprobación de salud sin credenciales', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ success: true, data: { estado: 'en linea' } });
  });

  it('mantiene la información de raíz disponible', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.nombre).toBe('RoyalStaySystem');
  });

  it('protege recursos de clientes sin JWT', async () => {
    const res = await request(app).get('/api/clientes');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('protege operaciones de escritura sin JWT', async () => {
    const res = await request(app).post('/api/reservas').send({ id_cliente: 1 });
    expect(res.statusCode).toBe(401);
  });

  it('protege dashboard y catálogos sin JWT', async () => {
    expect((await request(app).get('/api/dashboard')).statusCode).toBe(401);
    expect((await request(app).get('/api/catalogos')).statusCode).toBe(401);
  });

  it('responde 404 para rutas inexistentes', async () => {
    const res = await request(app).get('/ruta-que-no-existe');
    expect(res.statusCode).toBe(404);
  });
});
