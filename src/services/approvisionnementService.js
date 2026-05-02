const BaseService = require('./BaseService');

class ApprovisionnementService extends BaseService {
  constructor(repository) {
    super(repository);
  }

  async createApprovisionnement(data) {
    if (!data.fournisseurId || !data.produitId || !data.quantite) {
      throw new Error('Fournisseur, produit et quantité sont requis');
    }
    return await this.repository.createWithStockUpdate(data);
  }

  async updateApprovisionnement(id, data) {
    await this.getById(id);
    return await this.repository.updateWithStockUpdate(id, data);
  }

  async deleteApprovisionnement(id) {
    await this.getById(id);
    return await this.repository.deleteWithStockUpdate(id);
  }

  async getByProduit(produitId) {
    return await this.repository.findByProduit(produitId);
  }

  async getAllWithDetails() {
    return await this.repository.findAllWithDetails();
  }
}

module.exports = ApprovisionnementService;