import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Base d'utilisateurs en memoire (simulant la collection MongoDB "users")
const users = [
  {
    id: 'u1',
    name: 'Etudiant Polytech',
    email: 'etudiant@polytecsousse.tn',
    passwordHash: bcrypt.hashSync('mern2026', 10),
    role: 'author'
  }
];

// Signe un jeton JWT (payload public : jamais de mot de passe)
function signToken(user) {
  return jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
}

// Ne renvoie jamais passwordHash au client
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user || !password || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
  }
  res.status(200).json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/register (Defi 3)
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Nom, email et mot de passe sont obligatoires.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caracteres.' });
  }
  if (users.some((u) => u.email === email.trim())) {
    return res.status(409).json({ message: 'Un compte existe deja avec cet email.' });
  }
  const user = {
    id: `u${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    passwordHash: await bcrypt.hash(password, 10),
    role: 'author'
  };
  users.push(user);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

export default router;
