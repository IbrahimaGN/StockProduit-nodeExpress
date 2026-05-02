const cloudinary = require('cloudinary').v2;
const dotenv = require('dotenv');

dotenv.config();

// Configuration de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Fonction pour uploader une image
const uploadImage = async (imageBuffer, folder = 'produits') => {
  try {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: folder },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      
      // Convertir le buffer en stream et l'envoyer à Cloudinary
      const Readable = require('stream').Readable;
      const readableStream = new Readable();
      readableStream.push(imageBuffer);
      readableStream.push(null);
      readableStream.pipe(uploadStream);
    });
  } catch (error) {
    console.error('Erreur lors de l\'upload sur Cloudinary:', error);
    throw new Error('Erreur lors de l\'upload de l\'image');
  }
};

module.exports = cloudinary;
module.exports.uploadImage = uploadImage;