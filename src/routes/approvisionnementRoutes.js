const express = require('express');
const ApprovisionnementController = require('../controllers/approvisionnementController');
const ApprovisionnementService = require('../services/approvisionnementService');
const ApprovisionnementRepository = require('../repositories/approvisionnementRepository');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();
const repository = new ApprovisionnementRepository();
const service = new ApprovisionnementService(repository);
const controller = new ApprovisionnementController(service);

// ⚠️ IMPORTANT: Appliquer l'authentification à TOUTES les routes
router.use(authenticate);

// Routes
router.post('/', (req, res, next) => controller.create(req, res, next));
router.get('/', (req, res, next) => controller.getAll(req, res, next));
router.get('/:id', (req, res, next) => controller.getById(req, res, next));
router.put('/:id', (req, res, next) => controller.update(req, res, next));
router.delete('/:id', (req, res, next) => controller.delete(req, res, next));
router.get('/produit/:produitId', (req, res, next) => controller.getByProduit(req, res, next));

module.exports = router;