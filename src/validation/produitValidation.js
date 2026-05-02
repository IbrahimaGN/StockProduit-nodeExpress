const Joi = require('joi');

const produitSchema = Joi.object({
  libelle: Joi.string().required().min(2).max(100),
  prixUnitaire: Joi.number().required().positive(),
  quantiteStock: Joi.number().integer().min(0).default(0)
});

module.exports = { produitSchema };