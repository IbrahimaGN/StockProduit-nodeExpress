const BaseRepository = require('./BaseRepository');

class ApprovisionnementRepository extends BaseRepository {
  constructor() {
    super('approvisionnement');
  }

  async createWithStockUpdate(data) {
    // Utiliser une transaction
    return await this.prisma.$transaction(async (prisma) => {
      // Créer l'approvisionnement
      const approvisionnement = await prisma.approvisionnement.create({
        data: {
          date: data.date || new Date(),
          quantite: parseInt(data.quantite),
          fournisseurId: parseInt(data.fournisseurId),
          produitId: parseInt(data.produitId)
        },
        include: {
          fournisseur: true,
          produit: true
        }
      });
      
      // Mettre à jour le stock
      const produitMisAJour = await prisma.produit.update({
        where: { id: parseInt(data.produitId) },
        data: {
          quantiteStock: {
            increment: parseInt(data.quantite)
          }
        }
      });
      
      return { approvisionnement, produitMisAJour };
    });
  }

  async updateWithStockUpdate(id, data) {
    // Récupérer l'approvisionnement actuel
    const current = await this.findById(id);
    if (!current) throw new Error('Approvisionnement non trouvé');
    
    return await this.prisma.$transaction(async (prisma) => {
      // Retirer l'ancienne quantité du stock
      await prisma.produit.update({
        where: { id: current.produitId },
        data: {
          quantiteStock: {
            decrement: current.quantite
          }
        }
      });
      
      // Mettre à jour l'approvisionnement
      const updateData = {};
      if (data.quantite) updateData.quantite = parseInt(data.quantite);
      if (data.date) updateData.date = new Date(data.date);
      if (data.fournisseurId) updateData.fournisseurId = parseInt(data.fournisseurId);
      if (data.produitId) updateData.produitId = parseInt(data.produitId);
      
      const approvisionnement = await prisma.approvisionnement.update({
        where: { id: parseInt(id) },
        data: updateData
      });
      
      // Ajouter la nouvelle quantité au stock
      const nouvelleQuantite = data.quantite ? parseInt(data.quantite) : current.quantite;
      const produitMisAJour = await prisma.produit.update({
        where: { id: approvisionnement.produitId },
        data: {
          quantiteStock: {
            increment: nouvelleQuantite
          }
        }
      });
      
      return { approvisionnement, produitMisAJour };
    });
  }

  async deleteWithStockUpdate(id) {
    const current = await this.findById(id);
    if (!current) throw new Error('Approvisionnement non trouvé');
    
    return await this.prisma.$transaction(async (prisma) => {
      // Retirer la quantité du stock
      await prisma.produit.update({
        where: { id: current.produitId },
        data: {
          quantiteStock: {
            decrement: current.quantite
          }
        }
      });
      
      // Supprimer l'approvisionnement
      await prisma.approvisionnement.delete({
        where: { id: parseInt(id) }
      });
      
      return { message: 'Approvisionnement supprimé avec succès' };
    });
  }

  async findByProduit(produitId) {
    return await this.findMany(
      { produitId: parseInt(produitId) },
      {
        fournisseur: true,
        produit: true
      },
      { date: 'desc' }
    );
  }

  async findAllWithDetails() {
    return await this.findAll({
      fournisseur: true,
      produit: true
    });
  }
}

module.exports = ApprovisionnementRepository;