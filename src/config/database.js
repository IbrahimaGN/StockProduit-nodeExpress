const { PrismaClient } = require('@prisma/client');

// Création d'une instance unique de PrismaClient
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // En développement, on utilise une variable globale pour éviter
  // de créer plusieurs instances pendant le hot-reload
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log: ['query', 'info', 'warn', 'error'],
    });
  }
  prisma = global.prisma;
}

// Fonction pour tester la connexion à la base de données
const testConnection = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Base de données PostgreSQL connectée avec succès');
    
    // Afficher les informations de connexion (sans le mot de passe)
    const dbUrl = process.env.DATABASE_URL;
    const dbName = dbUrl.split('/').pop().split('?')[0];
    console.log(`📊 Base de données: ${dbName}`);
    
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion à la base de données:', error.message);
    return false;
  }
};

// Fonction pour déconnecter la base de données
const disconnectDatabase = async () => {
  try {
    await prisma.$disconnect();
    console.log('🔌 Déconnexion de la base de données');
  } catch (error) {
    console.error('❌ Erreur lors de la déconnexion:', error.message);
  }
};

// SUPPRIMER CETTE PARTIE QUI CAUSE L'ERREUR :
// prisma.$on('beforeExit', async () => {
//   console.log('🔄 Fermeture de la connexion à la base de données...');
// });

// Export de l'instance Prisma et des utilitaires
module.exports = {
  prisma,
  testConnection,
  disconnectDatabase
};