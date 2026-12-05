const request = require('supertest');
const app = require('../../app');

describe('Integracion: salud y contrato de la API', () => {
  it('GET / responde el contrato de salud', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        nombre: 'RoyalStaySystem',
        descripcion: 'Sistema de gestion hotelera (PMS)',
        version: '1.0.0',
        estado: 'en linea',
        api: '/api',
      },
    });
  });

  it('rutas inexistentes responden el formato de error', async () => {
    const res = await request(app).get('/ruta-que-no-existe');
    expect(res.statusCode).toEqual(404);
    expect(res.body.status).toEqual('fail');
    expect(typeof res.body.message).toEqual('string');
  });

  it('los módulos requieren autenticación antes de acceder a datos', async () => {
    const res = await request(app).get('/api/habitaciones');
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
