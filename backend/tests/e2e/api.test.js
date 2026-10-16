const request = require('supertest');
const app = require('../../app');

const MODULES = [
  'clientes',
  'personal',
  'seguridad',
  'habitaciones',
  'salones',
  'reservas',
  'servicios',
  'inventario',
  'mantenimiento',
  'facturacion',
  'reportes',
  'auditoria',
  'configuracion',
  'compartido',
];

describe('API RoyalStaySystem (e2e, sin base de datos)', () => {
  describe('GET /', () => {
    it('expone el estado del servicio', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.nombre).toEqual('RoyalStaySystem');
      expect(res.body.data.api).toEqual('/api');
    });
  });

  describe('GET /api (ruta base sin modulo)', () => {
    it('responde 404 segun lo documentado', async () => {
      const res = await request(app).get('/api');
      expect(res.statusCode).toEqual(404);
    });
  });

  MODULES.forEach((modulo) => {
    describe(`CRUD /api/${modulo}`, () => {
      it('lista recursos (GET /)', async () => {
        const res = await request(app).get(`/api/${modulo}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
      });

      it('responde 404 para un id inexistente (GET /:id)', async () => {
        const res = await request(app).get(`/api/${modulo}/99999`);
        expect(res.statusCode).toEqual(404);
      });

      it('crea recursos (POST /)', async () => {
        const res = await request(app).post(`/api/${modulo}`).send({ ejemplo: true });
        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toBe(true);
      });

      it('actualiza recursos (PUT /:id)', async () => {
        const res = await request(app).put(`/api/${modulo}/1`).send({ ejemplo: false });
        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
      });

      it('elimina recursos (DELETE /:id)', async () => {
        const res = await request(app).delete(`/api/${modulo}/1`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
      });
    });
  });
});
