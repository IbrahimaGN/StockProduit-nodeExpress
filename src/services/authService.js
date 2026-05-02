const BaseService = require('./BaseService');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Lire la clé JWT depuis les variables d'environnement
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_jwt_pour_production_2024_12345';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '24h';

/**
 * Génère un token JWT pour l'utilisateur
 * @param {Object} user - L'utilisateur connecté
 * @returns {string} Token JWT
 */
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role: user.role || 'USER',
      nom: user.nom 
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRE }
  );
};

class AuthService extends BaseService {
  constructor(repository) {
    super(repository);
  }

  /**
   * Inscription d'un nouvel utilisateur
   * @param {Object} userData - Données de l'utilisateur {email, password, nom}
   * @returns {Object} Utilisateur créé et token JWT
   */
  async register(userData) {
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await this.repository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('Cet email est déjà utilisé');
    }

    // Valider les données
    if (!userData.email || !userData.password || !userData.nom) {
      throw new Error('Email, mot de passe et nom sont requis');
    }

    if (userData.password.length < 6) {
      throw new Error('Le mot de passe doit contenir au moins 6 caractères');
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    // Créer l'utilisateur
    const user = await this.repository.create({
      email: userData.email,
      password: hashedPassword,
      nom: userData.nom,
      role: 'USER' // Rôle par défaut
    });

    // Générer le token JWT
    const token = generateToken(user);
    
    // Ne pas retourner le mot de passe
    const { password, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token
    };
  }

  /**
   * Connexion d'un utilisateur existant
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Object} Utilisateur connecté et token JWT
   */
  async login(email, password) {
    // Vérifier si l'utilisateur existe
    const user = await this.repository.findByEmail(email);
    if (!user) {
      throw new Error('Email ou mot de passe incorrect');
    }

    // Vérifier le mot de passe
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Email ou mot de passe incorrect');
    }

    // Générer le token JWT
    const token = generateToken(user);
    
    // Mettre à jour la dernière connexion (optionnel)
    // await this.repository.update(user.id, { lastLoginAt: new Date() });
    
    // Ne pas retourner le mot de passe
    const { password: _, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token
    };
  }

  /**
   * Récupérer le profil d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Object} Profil utilisateur
   */
  async getProfile(userId) {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Changer le mot de passe d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @param {string} oldPassword - Ancien mot de passe
   * @param {string} newPassword - Nouveau mot de passe
   * @returns {Object} Message de confirmation
   */
  async changePassword(userId, oldPassword, newPassword) {
    // Récupérer l'utilisateur
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    // Vérifier l'ancien mot de passe
    const isValidPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Ancien mot de passe incorrect');
    }

    // Valider le nouveau mot de passe
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Le nouveau mot de passe doit contenir au moins 6 caractères');
    }

    if (oldPassword === newPassword) {
      throw new Error('Le nouveau mot de passe doit être différent de l\'ancien');
    }

    // Hasher le nouveau mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Mettre à jour le mot de passe
    await this.repository.update(userId, { password: hashedPassword });
    
    return { 
      success: true,
      message: 'Mot de passe modifié avec succès' 
    };
  }

  /**
   * Vérifier si un email existe déjà
   * @param {string} email - Email à vérifier
   * @returns {boolean} True si l'email existe
   */
  async isEmailTaken(email) {
    const user = await this.repository.findByEmail(email);
    return !!user;
  }

  /**
   * Rafraîchir le token JWT
   * @param {number} userId - ID de l'utilisateur
   * @returns {Object} Nouveau token
   */
  async refreshToken(userId) {
    const user = await this.repository.findById(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    const token = generateToken(user);
    
    const { password, ...userWithoutPassword } = user;
    
    return {
      user: userWithoutPassword,
      token
    };
  }

  /**
   * Obtenir tous les utilisateurs (admin uniquement)
   * @returns {Array} Liste des utilisateurs
   */
  async getAllUsers() {
    const users = await this.repository.findAll();
    
    // Retirer les mots de passe
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  /**
   * Mettre à jour le rôle d'un utilisateur (admin uniquement)
   * @param {number} userId - ID de l'utilisateur
   * @param {string} role - Nouveau rôle (USER, ADMIN, MANAGER)
   * @returns {Object} Utilisateur mis à jour
   */
  async updateUserRole(userId, role) {
    const validRoles = ['USER', 'ADMIN', 'MANAGER'];
    if (!validRoles.includes(role)) {
      throw new Error(`Rôle invalide. Les rôles valides sont: ${validRoles.join(', ')}`);
    }

    const user = await this.repository.update(userId, { role });
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Supprimer un utilisateur (admin uniquement)
   * @param {number} userId - ID de l'utilisateur à supprimer
   * @returns {Object} Message de confirmation
   */
  async deleteUser(userId) {
    const user = await this.repository.delete(userId);
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }
    
    return { 
      success: true,
      message: 'Utilisateur supprimé avec succès' 
    };
  }

  /**
   * Déconnexion (côté client, pas de token invalidation côté serveur)
   * Le client doit supprimer le token de son stockage
   */
  async logout() {
    return { 
      success: true,
      message: 'Déconnexion réussie. Veuillez supprimer le token côté client.' 
    };
  }
}

module.exports = AuthService;