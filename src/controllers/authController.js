const BaseController = require('./BaseController');

class AuthController extends BaseController {
  constructor(service) {
    super(service);
  }

  async register(req, res, next) {
    try {
      const { email, password, nom } = req.body;
      
      if (!email || !password || !nom) {
        return res.status(400).json({
          success: false,
          message: 'Email, mot de passe et nom sont requis'
        });
      }

      const result = await this.service.register({ email, password, nom });
      
      res.status(201).json({
        success: true,
        data: result,
        message: 'Inscription réussie'
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email et mot de passe sont requis'
        });
      }

      const result = await this.service.login(email, password);
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'Connexion réussie'
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req, res, next) {
    try {
      const userId = req.user.id;
      const profile = await this.service.getProfile(userId);
      
      res.status(200).json({
        success: true,
        data: profile
      });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const userId = req.user.id;
      const { oldPassword, newPassword } = req.body;
      
      if (!oldPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Ancien et nouveau mot de passe sont requis'
        });
      }

      const result = await this.service.changePassword(userId, oldPassword, newPassword);
      
      res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;