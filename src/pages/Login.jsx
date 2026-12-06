import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api from '../services/api';
import { loginSuccess } from '../redux/authSlice';

const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' };
const labelStyle = { display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' };

export default function Login() {
  const [email, setEmail] = useState('etudiant@polytecsousse.tn');
  const [password, setPassword] = useState('mern2026');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      setEnvoi(true);
      const res = await api.post('/auth/login', { email, password });
      // Envoie { token, user } au reducer authSlice (visible dans Redux DevTools !)
      dispatch(loginSuccess({ token: res.data.token, user: res.data.user }));
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Identifiants invalides.');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Connexion au Portail</h2>
      {erreur && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={labelStyle}>Adresse Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle}>Mot de passe</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} />
        </div>
        <button type="submit" className="btn-primary" disabled={envoi}>
          {envoi ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      <p style={{ marginTop: '16px', fontSize: '0.9rem', color: '#64748b', textAlign: 'center' }}>
        Pas encore de compte ? <Link to="/register" style={{ color: '#2563eb' }}>Creer un compte auteur</Link>
      </p>
    </div>
  );
}
