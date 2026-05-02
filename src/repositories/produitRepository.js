const BaseRepository = require('./BaseRepository');
const cloudinary = require('../utils/cloudinary');

class ProduitRepository extends BaseRepository {
  constructor() {
    super('produit');
  }

  // ✅ Vérifier si un produit existe déjà par son libellé
  async findByLibelle(libelle) {
    return await this.findOne({ libelle: libelle });
  }

  // ✅ Vérifier si un produit existe (sauf un ID spécifique)
  async existsByLibelle(libelle, excludeId = null) {
    const where = { libelle: libelle };
    if (excludeId) {
      where.id = { not: parseInt(excludeId) };
    }
    const count = await this.prisma.produit.count({ where });
    return count > 0;
  }

  // ✅ Méthode createWithImage - CORRIGÉE
  async createWithImage(data, imageBuffer) {
    // Vérifier si le produit existe déjà
    const existing = await this.findByLibelle(data.libelle);
    if (existing) {
      throw new Error('Un produit avec ce libellé existe déjà');
    }

    // Upload de l'image sur Cloudinary
    const b64 = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(b64, {
      folder: 'produits'
    });
    
    // Créer le produit avec l'URL de l'image
    return await this.create({
      ...data,
      imageUrl: result.secure_url
    });
  }

  // ✅ Méthode updateWithImage
  async updateWithImage(id, data, imageBuffer) {
    // Vérifier si un autre produit a le même libellé
    if (data.libelle) {
      const existing = await this.prisma.produit.findFirst({
        where: {
          libelle: data.libelle,
          id: { not: parseInt(id) }
        }
      });
      if (existing) {
        throw new Error('Un autre produit avec ce libellé existe déjà');
      }
    }

    if (imageBuffer) {
      const b64 = `data:image/jpeg;base64,${imageBuffer.toString('base64')}`;
      const result = await cloudinary.uploader.upload(b64, {
        folder: 'produits'
      });
      data.imageUrl = result.secure_url;
    }
    
    return await this.update(id, data);
  }

  // ✅ Méthode addToStock
  async addToStock(libelle, quantite, prixUnitaire = null, imageUrl = null) {
    let produit = await this.findByLibelle(libelle);
    
    if (produit) {
      // Produit existe: on met à jour la quantité
      const newQuantite = produit.quantiteStock + quantite;
      const updateData = { quantiteStock: newQuantite };
      
      if (prixUnitaire) {
        updateData.prixUnitaire = prixUnitaire;
      }
      
      return await this.update(produit.id, updateData);
    } else {
      // Produit n'existe pas: on le crée
      if (!imageUrl) {
        throw new Error('L\'image est requise pour un nouveau produit');
      }
      return await this.create({
        libelle,
        prixUnitaire: prixUnitaire || 0,
        quantiteStock: quantite,
        imageUrl
      });
    }
  }

  async incrementStock(id, quantity) {
    return await this.prisma.produit.update({
      where: { id: parseInt(id) },
      data: {
        quantiteStock: {
          increment: parseInt(quantity)
        }
      }
    });
  }

  async decrementStock(id, quantity) {
    const produit = await this.findById(id);
    if (!produit) throw new Error('Produit non trouvé');
    if (produit.quantiteStock < quantity) {
      throw new Error('Stock insuffisant');
    }
    
    return await this.prisma.produit.update({
      where: { id: parseInt(id) },
      data: {
        quantiteStock: {
          decrement: parseInt(quantity)
        }
      }
    });
  }
}

module.exports = ProduitRepository;