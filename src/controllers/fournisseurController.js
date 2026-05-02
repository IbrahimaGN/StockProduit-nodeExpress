const BaseController = require('./BaseController');

class FournisseurController extends BaseController {
  constructor(service) {
    super(service);
  }

  getIncludeOptions(req) {
    const { include } = req.query;
    if (include === 'approvisionnements') {
      return {
        approvisionnements: {
          include: {
            produit: true
          }
        }
      };
    }
    return {};
  }

  async getAllWithApprovisionnements(req, res, next) {
    try {
      const results = await this.service.getAllWithApprovisionnements();
      res.status(200).json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = FournisseurController;