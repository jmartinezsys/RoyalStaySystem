function createService(model) {
  return {
    findAll: (options) => model.findAll(options),
    findById: (id) => model.findById(id),
    create: (data, context) => model.create(data, context),
    update: (id, data) => model.update(id, data),
    remove: (id) => model.remove(id),
  };
}

module.exports = { createService };
