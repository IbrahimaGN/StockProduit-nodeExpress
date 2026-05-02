const express = require('express');
const FournisseurController = require('../controllers/fournisseurController');
const FournisseurService = require('../services/fournisseurService');
const FournisseurRepository = require('../repositories/fournisseurRepository');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();
const repository = new FournisseurRepository();
const service = new FournisseurService(repository);
const controller = new FournisseurController(service);

// ⚠️ IMPORTANT: Appliquer l'authentification à TOUTES les routes
router.use(authenticate);

// Routes
router.post('/', (req, res, next) => controller.create(req, res, next));
router.get('/', (req, res, next) => controller.getAll(req, res, next));
router.get('/:id', (req, res, next) => controller.getById(req, res, next));
router.put('/:id', (req, res, next) => controller.update(req, res, next));
router.delete('/:id', (req, res, next) => controller.delete(req, res, next));

module.exports = router;