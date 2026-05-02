const BaseService = require('./BaseService');

class ProduitService extends BaseService {
  constructor(repository) {
    super(repository);
  }

  // ✅ Méthode createWithImage doit appeler la méthode du repository
  async createWithImage(data, imageFile) {
    if (!imageFile) {
      throw new Error('Image requise');
    }
    return await this.repository.createWithImage(data, imageFile.buffer);
  }

  async updateWithImage(id, data, imageFile) {
    await this.getById(id);
    const imageBuffer = imageFile ? imageFile.buffer : null;
    return await this.repository.updateWithImage(id, data, imageBuffer);
  }

  async addOrUpdateStock(libelle, quantite, prixUnitaire, imageFile) {
    let imageUrl = null;
    
    if (imageFile) {
      const b64 = `data:image/jpeg;base64,${imageFile.buffer.toString('base64')}`;
      const cloudinary = require('../utils/cloudinary');
      const result = await cloudinary.uploader.upload(b64, { folder: 'produits' });
      imageUrl = result.secure_url;
    }
    
    return await this.repository.addToStock(libelle, quantite, prixUnitaire, imageUrl);
  }

  async isLibelleAvailable(libelle, excludeId = null) {
    return !(await this.repository.existsByLibelle(libelle, excludeId));
  }

  async incrementStock(id, quantity) {
    if (!quantity || quantity <= 0) {
      throw new Error('La quantité doit être positive');
    }
    return await this.repository.incrementStock(id, quantity);
  }

  async decrementStock(id, quantity) {
    if (!quantity || quantity <= 0) {
      throw new Error('La quantité doit être positive');
    }
    return await this.repository.decrementStock(id, quantity);
  }
}

module.exports = ProduitService;