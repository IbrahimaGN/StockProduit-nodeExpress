class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async create(data) {
    return await this.repository.create(data);
  }

  async getAll(include = {}) {
    return await this.repository.findAll(include);
  }

  async getById(id, include = {}) {
    const item = await this.repository.findById(id, include);
    if (!item) {
      throw new Error('Ressource non trouvée');
    }
    return item;
  }

  async update(id, data) {
    await this.getById(id);
    return await this.repository.update(id, data);
  }

  async delete(id) {
    await this.getById(id);
    return await this.repository.delete(id);
  }
}

module.exports = BaseService;