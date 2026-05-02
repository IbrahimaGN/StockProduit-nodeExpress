const BaseController = require('./BaseController');

class ApprovisionnementController extends BaseController {
  constructor(service) {
    super(service);
  }

  async create(req, res, next) {
    try {
      const result = await this.service.createApprovisionnement(req.body);
      res.status(201).json({
        success: true,
        data: result.approvisionnement,
        produitMisAJour: result.produitMisAJour,
        message: 'Approvisionnement enregistré avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const result = await this.service.updateApprovisionnement(id, req.body);
      res.status(200).json({
        success: true,
        data: result.approvisionnement,
        produitMisAJour: result.produitMisAJour,
        message: 'Approvisionnement modifié avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      await this.service.deleteApprovisionnement(id);
      res.status(200).json({
        success: true,
        message: 'Approvisionnement supprimé avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  async getByProduit(req, res, next) {
    try {
      const { produitId } = req.params;
      const results = await this.service.getByProduit(produitId);
      res.status(200).json({
        success: true,
        count: results.length,
        data: results
      });
    } catch (error) {
      next(error);
    }
  }

  getIncludeOptions(req) {
    return {
      fournisseur: true,
      produit: true
    };
  }
}

module.exports = ApprovisionnementController;