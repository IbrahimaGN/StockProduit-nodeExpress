const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json');
const errorHandler = require('./middlewares/errorHandler');
const { testConnection } = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const fournisseurRoutes = require('./routes/fournisseurRoutes');
const produitRoutes = require('./routes/produitRoutes');
const approvisionnementRoutes = require('./routes/approvisionnementRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============ CONFIGURATION CORS ============
// Option 1: CORS permissif (développement uniquement)
app.use(cors({
    origin: '*',  // Permet toutes les origines
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Content-Length', 'X-Requested-With'],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204
}));

// Option 2: CORS plus restrictif (recommandé)
// const allowedOrigins = ['http://localhost:3000', 'http://localhost:8000', 'http://127.0.0.1:3000'];
// app.use(cors({
//     origin: function(origin, callback) {
//         if (!origin) return callback(null, true);
//         if (allowedOrigins.indexOf(origin) === -1) {
//             const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
//             return callback(new Error(msg), false);
//         }
//         return callback(null, true);
//     },
//     credentials: true,
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization']
// }));

// Option 3: Version simple
// app.use(cors());

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes publiques (pas d'authentification)
app.use('/api/auth', authRoutes);

// Routes protégées (authentification requise)
app.use('/api/fournisseurs', fournisseurRoutes);
app.use('/api/produits', produitRoutes);
app.use('/api/approvisionnements', approvisionnementRoutes);

// Route d'accueil
app.get('/', (req, res) => {
    res.json({
        name: 'API Gestion des Approvisionnements',
        version: '1.0.0',
        documentation: '/api-docs',
        endpoints: {
            auth: '/api/auth',
            fournisseurs: '/api/fournisseurs',
            produits: '/api/produits',
            approvisionnements: '/api/approvisionnements'
        }
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date() });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route non trouvée'
    });
});

// Middleware de gestion des erreurs
app.use(errorHandler);

// Démarrage du serveur
const startServer = async () => {
    const dbConnected = await testConnection();
    if (!dbConnected) {
        console.error('❌ Impossible de démarrer le serveur sans connexion à la base de données');
        process.exit(1);
    }
    
    app.listen(PORT, () => {
        console.log(`\n🚀 Serveur démarré avec succès !`);
        console.log(`📡 Port: ${PORT}`);
        console.log(`📍 URL: http://localhost:${PORT}`);
        console.log(`📚 Documentation Swagger: http://localhost:${PORT}/api-docs`);
        console.log(`🔒 Toutes les routes (sauf /api/auth) sont protégées par JWT\n`);
    });
};

startServer();

module.exports = app;