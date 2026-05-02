const Joi = require('joi');

const approvisionnementSchema = Joi.object({
  date: Joi.date().default(Date.now),
  quantite: Joi.number().integer().required().positive(),
  fournisseurId: Joi.number().integer().required(),
  produitId: Joi.number().integer().required()
});

module.exports = { approvisionnementSchema };