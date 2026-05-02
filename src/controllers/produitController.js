const BaseController = require('./BaseController');

class ProduitController extends BaseController {
  constructor(service) {
    super(service);
  }

  async create(req, res, next) {
    try {
      // ✅ Ajoutez ce log pour vérifier si le fichier est reçu
      console.log('📝 Body reçu:', req.body);
      console.log('📁 Fichier reçu:', req.file);
      
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Aucune image reçue. Veuillez ajouter une image avec le champ "image".'
        });
      }

      const { libelle, prixUnitaire, quantiteStock } = req.body;
      const data = { 
        libelle, 
        prixUnitaire: parseFloat(prixUnitaire), 
        quantiteStock: parseInt(quantiteStock) || 0 
      };
      
      const result = await this.service.createWithImage(data, req.file);
      
      res.status(201).json({
        success: true,
        data: result,
        message: 'Produit créé avec succès'
      });
    } catch (error) {
      next(error);
    }
  }

  // ... reste du code
}

module.exports = ProduitController;