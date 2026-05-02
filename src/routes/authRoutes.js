const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const AuthService = require('../services/authService');
const UserRepository = require('../repositories/userRepository');
const { authenticate } = require('../middlewares/auth');

const repository = new UserRepository();
const service = new AuthService(repository);
const controller = new AuthController(service);

// Routes publiques
router.post('/register', (req, res, next) => controller.register(req, res, next));
router.post('/login', (req, res, next) => controller.login(req, res, next));

// Routes protégées
router.get('/profile', authenticate, (req, res, next) => controller.getProfile(req, res, next));
router.put('/change-password', authenticate, (req, res, next) => controller.changePassword(req, res, next));

module.exports = router;