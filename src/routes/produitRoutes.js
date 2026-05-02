const express = require('express');
const ProduitController = require('../controllers/produitController');
const ProduitService = require('../services/produitService');
const ProduitRepository = require('../repositories/produitRepository');
const upload = require('../middlewares/upload');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();
const repository = new ProduitRepository();
const service = new ProduitService(repository);
const controller = new ProduitController(service);

// ✅ Middleware de débogage AVANT la route
router.use((req, res, next) => {
  console.log('=== DÉBOGAGE REQUÊTE ===');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Content-Type:', req.headers['content-type']);
  console.log('Body:', req.body);
  console.log('Files:', req.files);
  console.log('File:', req.file);
  next();
});

// ✅ Route POST avec logs
router.post('/', 
  authenticate,
  (req, res, next) => {
    console.log('🟢 Avant upload - Content-Type:', req.headers['content-type']);
    next();
  },
  upload.single('image'),
  (req, res, next) => {
    console.log('🟢 Après upload - req.file:', req.file);
    console.log('🟢 Après upload - req.body:', req.body);
    next();
  },
  (req, res, next) => controller.create(req, res, next)
);

router.get('/', authenticate, (req, res, next) => controller.getAll(req, res, next));
router.get('/:id', authenticate, (req, res, next) => controller.getById(req, res, next));
router.put('/:id', authenticate, upload.single('image'), (req, res, next) => controller.update(req, res, next));
router.delete('/:id', authenticate, (req, res, next) => controller.delete(req, res, next));
router.patch('/:id/increment', authenticate, (req, res, next) => controller.incrementStock(req, res, next));
router.patch('/:id/decrement', authenticate, (req, res, next) => controller.decrementStock(req, res, next));

module.exports = router;