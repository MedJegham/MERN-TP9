import 'dotenv/config'; // Ligne 1 : charge GEMINI_API_KEY, JWT_SECRET, MONGO_URI... depuis .env
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js'; // Import du nouveau routeur IA (Seance 9)
import { protect } from './middleware/authMiddleware.js';

const app = express();
// Render/Railway imposent leur port via process.env.PORT (sinon 502 Bad Gateway)
const PORT = process.env.PORT || 5000;

app.disable('x-powered-by');
// Render place un reverse proxy devant Express : necessaire pour que express-rate-limit lise la vraie IP
app.set('trust proxy', 1);

// 1. CORS dynamique : autorise localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));

// 2. Parser automatiquement le corps JSON des requetes POST
app.use(express.json());

// 3. Connexion MongoDB Atlas (optionnelle : sans MONGO_URI l'API tourne en memoire)
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('[MongoDB] Connecte a Atlas'))
    .catch((err) => console.error('[MongoDB] Echec de connexion :', err.message));
}

// 4. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// 5. Routeurs : POST /api/auth/login|register et POST /api/ai/draft|summarize
app.use('/api/auth', authRoutes); // Routeur Auth (Seance 8)
app.use('/api/ai', aiRoutes);     // Routeur IA (/draft & /summarize)

// Base d'articles initiale (simulant la collection MongoDB)
let articles = [
  {
    id: 1,
    titre: "L'essor du MERN Stack en 2026",
    auteur: 'Dr. Gueddes',
    categorie: 'Architecture',
    contenu: 'Le couplage de Node.js, Express, MongoDB et React permet de construire des applications Single-Page reactives et modulaires.'
  },
  {
    id: 2,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Ing. Slim',
    categorie: 'Cybersecurite',
    contenu: 'Les jetons signes cryptographiquement remplacent les sessions serveur en memoire et facilitent la montee en charge.'
  },
  {
    id: 3,
    titre: 'Flux Unidirectionnel Redux Toolkit',
    auteur: 'Dr. Gueddes',
    categorie: 'Front-End',
    contenu: 'Utilisation conjointe de createSlice et Immer pour garantir des mises a jour d etat predictibles et tracables.'
  },
  {
    id: 4,
    titre: 'Communication Asynchrone avec Axios',
    auteur: 'Dr. Gueddes',
    categorie: 'Back-End',
    contenu: 'Une instance Axios centralisee simplifie les appels HTTP GET, POST et DELETE entre React Router et Express.'
  }
];

// GET /api/articles : Retourne la liste complete
app.get('/api/articles', (req, res) => {
  res.status(200).json(articles);
});

// GET /api/articles/:id : Retourne un article par son identifiant
app.get('/api/articles/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const article = articles.find((a) => a.id === id);
  if (!article) {
    return res.status(404).json({ message: 'Article introuvable sur le serveur.' });
  }
  res.status(200).json(article);
});

// POST /api/articles : Ajoute un nouvel article (route privee protegee par JWT)
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Le titre et le contenu sont obligatoires.' });
  }
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Architecture',
    auteur: req.user.name, // Signe par Express a partir du jeton verifie (jamais du client)
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

// DELETE /api/articles/:id : Supprime un article (route privee protegee par JWT)
app.delete('/api/articles/:id', protect, (req, res) => {
  const id = parseInt(req.params.id, 10);
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprime avec succes.', id });
});

// Gestionnaire d'erreurs global : origine CORS refusee -> 403 JSON (jamais de stack trace au client)
app.use((err, req, res, next) => {
  if (err.message === 'Origine bloquee par CORS_ORIGINS') {
    return res.status(403).json({ message: err.message });
  }
  const status = err.status || 500;
  if (status >= 500) console.error('[Erreur serveur]', err);
  res.status(status).json({ message: status < 500 ? 'Requete invalide (JSON mal forme ?).' : 'Erreur interne du serveur.' });
});

app.listen(PORT, () => {
  console.log(`[API Express + CORS] Serveur actif sur le port ${PORT} (GET /api/health)`);
  console.log(`[CORS] Origines autorisees : ${allowedOrigins.join(', ')}`);
});
