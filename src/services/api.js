import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

const api = axios.create({
  // En production (Vercel) : VITE_API_URL=https://mon-blog-api.onrender.com/api
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// ETAPE 2 : Intercepteur execute automatiquement avant chaque requete HTTP
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config; // Indispensable : retourne la configuration modifiee a Axios
});

// Defi 2 : Deconnexion automatique si Express repond 401 (jeton expire ou invalide)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !isLoginCall) {
      store.dispatch(logout());
      // api.js est hors composant React (pas de useNavigate) -> redirection navigateur
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
