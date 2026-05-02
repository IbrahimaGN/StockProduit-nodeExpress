class BaseController {
  constructor(service) {
    this.service = service;
  }

  async create(req, res, next) {
    try {
      const data = req.body;
      const result = await this.service.create(data);
      res.status(201).json({
        success: true,
        data: result,
        message: 'Ressource créée avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const include = this.getIncludeOptions ? this.getIncludeOptions(req) : {};
      const results = await this.service.getAll(include);
      res.status(200).json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const include = this.getIncludeOptions ? this.getIncludeOptions(req) : {};
      const result = await this.service.getById(id, include);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const data = req.body;
      const result = await this.service.update(id, data);
      res.status(200).json({
        success: true,
        data: result,
        message: 'Ressource modifiée avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      await this.service.delete(id);
      res.status(200).json({
        success: true,
        message: 'Ressource supprimée avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  getIncludeOptions(req) {
    return {};
  }
}

module.exports = BaseController;