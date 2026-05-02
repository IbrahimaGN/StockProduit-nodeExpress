const BaseRepository = require('./BaseRepository');

class FournisseurRepository extends BaseRepository {
  constructor() {
    super('fournisseur');
  }

  async findWithApprovisionnements(id) {
    return await this.findById(id, {
      approvisionnements: {
        include: {
          produit: true
        }
      }
    });
  }

  async findAllWithApprovisionnements() {
    return await this.findAll({
      approvisionnements: {
        include: {
          produit: true
        }
      }
    });
  }
}

module.exports = FournisseurRepository;