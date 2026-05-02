const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  // Créer un utilisateur admin par défaut
  const adminEmail = 'admin@example.com';
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        nom: 'Administrateur',
        role: 'ADMIN'
      }
    });
    console.log('Utilisateur admin créé avec succès');
    console.log('Email: admin@example.com');
    console.log('Mot de passe: admin123');
  } else {
    console.log('Utilisateur admin existe déjà');
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });