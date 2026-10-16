const { createService } = require('../../src/compartido/crud/service');
const { createController } = require('../../src/compartido/crud/controller');
const { createRouter } = require('../../src/compartido/crud/router');

function mockRes() {
  const res = {};
  res.statusCode = 200;
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    res.body = body;
    return res;
  };
  return res;
}

describe('Fabrica compartida src/compartido/crud (unit)', () => {
  const fakeModel = {
    findAll: async () => [{ id: 1 }],
    findById: async (id) => (Number(id) === 1 ? { id: 1 } : null),
    create: async (data) => ({ id: 2, ...data }),
    update: async (id, data) => ({ id: Number(id), ...data }),
    remove: async (id) => ({ id: Number(id) }),
  };

  describe('createService', () => {
    it('delega cada operacion al modelo', async () => {
      const service = createService(fakeModel);
      expect(await service.findAll()).toEqual([{ id: 1 }]);
      expect(await service.findById(1)).toEqual({ id: 1 });
      expect(await service.create({ a: 1 })).toEqual({ id: 2, a: 1 });
      expect(await service.update(1, { a: 2 })).toEqual({ id: 1, a: 2 });
      expect(await service.remove(1)).toEqual({ id: 1 });
    });
  });

  describe('createController', () => {
    const controller = createController(createService(fakeModel));
    const next = (error) => {
      throw error;
    };

    it('index responde 200 con la lista', async () => {
      const res = mockRes();
      await controller.index({ params: {}, body: {} }, res, next);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual({ success: true, data: [{ id: 1 }] });
    });

    it('show responde 404 cuando no existe', async () => {
      const res = mockRes();
      await controller.show({ params: { id: '99' }, body: {} }, res, next);
      expect(res.statusCode).toEqual(404);
    });

    it('store responde 201 con el recurso creado', async () => {
      const res = mockRes();
      await controller.store({ params: {}, body: { a: 1 } }, res, next);
      expect(res.statusCode).toEqual(201);
      expect(res.body.data).toEqual({ id: 2, a: 1 });
    });

    it('destroy confirma la eliminacion', async () => {
      const res = mockRes();
      await controller.destroy({ params: { id: '1' }, body: {} }, res, next);
      expect(res.statusCode).toEqual(200);
      expect(res.body).toEqual({ success: true, message: 'Eliminado' });
    });
  });

  describe('createRouter', () => {
    it('registra las 5 rutas CRUD estandar', () => {
      const controller = createController(createService(fakeModel));
      const router = createRouter(controller);
      expect(typeof router).toEqual('function');
      expect(router.stack).toHaveLength(5);
    });
  });
});
