const BaseService = require('./BaseService');

class FournisseurService extends BaseService {
  constructor(repository) {
    super(repository);
  }

  async getAllWithApprovisionnements() {
    return await this.repository.findAllWithApprovisionnements();
  }

  async getByIdWithApprovisionnements(id) {
    const fournisseur = await this.repository.findWithApprovisionnements(id);
    if (!fournisseur) {
      throw new Error('Fournisseur non trouvé');
    }
    return fournisseur;
  }
}

module.exports = FournisseurService;