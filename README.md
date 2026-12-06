# Séance 9 (Finale) – MERN + IA Gemini (proxy BFF JWT) & Déploiement Cloud

Suite du projet S7 → S8 : React Router + Redux Toolkit (`authSlice`) + JWT, enrichi d'un
assistant **Google Gemini** (`gemini-3.5-flash-lite`, Free Tier) isolé côté Express.

## URLs en production (Défi 3)

| Service | URL |
|---|---|
| Front React (Vercel) | `https://<votre-projet>.vercel.app` |
| API Express (Render) | `https://<votre-service>.onrender.com/api/health` |

## Démarrage local (2 terminaux)

```bash
npm install
cp .env.example .env      # puis renseigner GEMINI_API_KEY (https://aistudio.google.com/apikey)
npm run server            # Terminal 1 : API Express sur :5000
npm run dev               # Terminal 2 : React Vite sur :5173
```

Compte de test : `etudiant@polytecsousse.tn` / `mern2026`.
Sans clé Gemini valide, l'API passe automatiquement en **mode démo** hors-ligne.

## Variables d'environnement

| Variable | Où | Rôle |
|---|---|---|
| `GEMINI_API_KEY` | Render / `.env` (privé) | Clé Google AI Studio, lue uniquement par Express |
| `GEMINI_MODEL` | Render / `.env` | `gemini-3.5-flash-lite` par défaut |
| `JWT_SECRET` | Render / `.env` (privé) | Signature des jetons JWT |
| `MONGO_URI` | Render / `.env` (privé) | Chaîne MongoDB Atlas (optionnelle : sinon `memory-demo`) |
| `CORS_ORIGINS` | Render / `.env` | Liste blanche, ex. `http://localhost:5173,https://mon-blog-mern.vercel.app` |
| `VITE_API_URL` | Vercel (public) | ex. `https://mon-blog-api.onrender.com/api` (sans `/` final) |

> Ne jamais préfixer la clé Gemini par `VITE_` : elle serait copiée en clair dans `dist/`.

## Routes API

| Méthode | Route | Protection |
|---|---|---|
| GET | `/api/health` | publique (sonde Render) |
| POST | `/api/auth/login`, `/api/auth/register` | publique |
| GET | `/api/articles`, `/api/articles/:id` | publique |
| POST / DELETE | `/api/articles`, `/api/articles/:id` | JWT `protect` |
| POST | `/api/ai/draft` `{ titre, ton? }` → `{ brouillon }` | JWT `protect` + 10 req/min/IP |
| POST | `/api/ai/summarize` `{ titre, contenu }` → `{ points[], tempsLecture }` | publique |

`ton` ∈ `academique` · `vulgarisation` · `synthetique` (Défi 1).

## Fichiers ajoutés en Séance 9

- `server/services/geminiService.js` – prompts structurés (ROLE, PUBLIC, FORMAT, TÂCHE, SÉCURITÉ) + sortie JSON avec schéma
- `server/routes/aiRoutes.js` – routeur `/api/ai` (`/draft`, `/summarize`), `express-rate-limit` (Défi 2)
- `server/server.js` – `dotenv/config`, `PORT` dynamique, CORS `CORS_ORIGINS`, `GET /api/health`, Mongoose optionnel
- `src/pages/ArticleCreate.jsx` – bouton *Générer brouillon (Gemini)* + choix du ton
- `src/pages/ArticleDetail.jsx` – panneau *Synthèse Express par Gemini*
- `src/services/api.js` – `baseURL: import.meta.env.VITE_API_URL`
- `vercel.json` – réécriture SPA (pas de 404 au F5)
- `.gitignore`, `.env.example`

## Déploiement

1. **GitHub** : `git add .` → vérifier avec `git status` que `.env` n'apparaît pas → commit → push.
2. **MongoDB Atlas** : cluster M0, utilisateur, Network Access `0.0.0.0/0`, copier `MONGO_URI`.
3. **Render** (Web Service, Free) : Build `npm install`, Start `node server/server.js`,
   variables `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGINS`. Vérifier `/api/health`.
4. **Vercel** : preset Vite, Output `dist`, variable `VITE_API_URL`, puis ajouter l'URL Vercel
   dans `CORS_ORIGINS` sur Render.
