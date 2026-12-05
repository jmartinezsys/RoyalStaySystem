function createController(service) {
  return {
    index: async (req, res, next) => {
      try {
        const result = await service.findAll(req.query);
        const data = Array.isArray(result) ? result : result.rows;
        res.json({
          success: true,
          data,
          ...(result && !Array.isArray(result)
            ? { meta: { total: result.total, page: result.page, limit: result.limit } }
            : {}),
        });
      } catch (error) {
        next(error);
      }
    },

    show: async (req, res, next) => {
      try {
        const data = await service.findById(req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'No encontrado' });
        res.json({ success: true, data });
      } catch (error) {
        next(error);
      }
    },

    store: async (req, res, next) => {
      try {
        const data = await service.create(req.body, req.user);
        res.status(201).json({ success: true, data });
      } catch (error) {
        next(error);
      }
    },

    update: async (req, res, next) => {
      try {
        const data = await service.update(req.params.id, req.body);
        if (!data) return res.status(404).json({ success: false, message: 'No encontrado' });
        res.json({ success: true, data });
      } catch (error) {
        next(error);
      }
    },

    destroy: async (req, res, next) => {
      try {
        const removed = await service.remove(req.params.id);
        if (!removed) return res.status(404).json({ success: false, message: 'No encontrado' });
        res.json({ success: true, message: 'Eliminado' });
      } catch (error) {
        next(error);
      }
    },
  };
}

module.exports = { createController };
