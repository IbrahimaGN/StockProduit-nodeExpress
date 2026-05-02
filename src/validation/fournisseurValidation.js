const Joi = require('joi');

const fournisseurSchema = Joi.object({
  nom: Joi.string().required().min(2).max(100),
  telephone: Joi.string().required().pattern(/^[0-9]{9,15}$/),
  adresse: Joi.string().required().min(5).max(200)
});

module.exports = { fournisseurSchema };