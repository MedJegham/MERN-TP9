import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

const linkClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

export default function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ fontSize: '1.2rem' }}>Polytech Portal -- MERN S8</h1>
        <nav style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* L'attribut "end" sur "/" evite qu'Accueil reste actif sur "/articles" */}
          <NavLink to="/" end className={linkClass}>Accueil</NavLink>
          <NavLink to="/articles" className={linkClass}>Articles (API)</NavLink>
          {/* Masquer le lien n'est qu'un confort : la vraie protection est <ProtectedRoute> + protect */}
          {user && <NavLink to="/nouveau" className={linkClass}>+ Publier</NavLink>}
          <NavLink to="/a-propos" className={linkClass}>A Propos</NavLink>

          {user ? (
            <button
              onClick={handleLogout}
              style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}
            >
              Deconnexion ({user.name})
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Connexion</NavLink>
              <NavLink to="/register" className={linkClass}>Inscription</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
