import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams(); // 1. Lit le segment :id dans l'URL (/articles/2 -> "2")
  const navigate = useNavigate();
  // Defi 1 (S8) : le bouton Supprimer n'est affiche qu'aux utilisateurs connectes
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Seance 9 : synthese JSON structuree par Gemini (POST /api/ai/summarize)
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreurIA, setErreurIA] = useState('');

  const handleResumer = async () => {
    try {
      setErreurIA('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } catch (err) {
      setErreurIA(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  // 2. Requete GET ciblee relancee a chaque changement de :id
  useEffect(() => {
    async function fetchOne() {
      try {
        setLoading(true);
        setError(null);
        setSynthese(null); // nouvelle page -> on efface la synthese precedente
        setErreurIA('');
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch (err) {
        setArticle(null);
        setError(
          err.response?.status === 404
            ? `Article #${id} introuvable sur le serveur.`
            : 'Impossible de contacter le serveur Express (port 5000).'
        );
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]);

  // Defi 1 : suppression DELETE /api/articles/:id puis redirection
  const handleDelete = async () => {
    if (!window.confirm(`Supprimer definitivement l'article "${article.titre}" ?`)) return;
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      // 401 : l'intercepteur de reponse deconnecte et redirige vers /login
      if (err.response?.status !== 401) setError('La suppression a echoue.');
    }
  };

  if (loading) return <p>Chargement de l'article #{id}...</p>;

  if (error || !article) {
    return (
      <div style={{ background: '#fef2f2', padding: '20px', borderRadius: '8px', color: '#b91c1c' }}>
        <h3>{error || 'Article introuvable.'}</h3>
        <Link to="/articles" style={{ color: '#2563eb', display: 'inline-block', marginTop: '10px' }}>&larr; Retour au catalogue</Link>
      </div>
    );
  }

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <span className="badge">{article.categorie}</span>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.titre}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.auteur}</strong> &bull; ID #{article.id}</p>

      {/* Panneau "Synthese Express par Gemini" (sortie JSON structuree) */}
      <section style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '10px', padding: '14px 16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <strong style={{ color: '#047857' }}>Synthese Express par Gemini</strong>
          <button
            type="button"
            onClick={handleResumer}
            disabled={loadingAI}
            style={{ background: '#059669', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: '600', cursor: loadingAI ? 'wait' : 'pointer', opacity: loadingAI ? 0.7 : 1 }}
          >
            {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
          </button>
        </div>
        {erreurIA && <p style={{ color: '#b91c1c', marginTop: '8px' }}>{erreurIA}</p>}
        {synthese && (
          <div style={{ marginTop: '10px', color: '#065f46' }}>
            <p style={{ fontSize: '0.85rem', marginBottom: '6px' }}>Temps de lecture estime : {synthese.tempsLecture} min</p>
            <ul style={{ paddingLeft: '20px', lineHeight: 1.6 }}>
              {synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}
            </ul>
          </div>
        )}
      </section>

      <p style={{ lineHeight: 1.7, color: '#1e293b' }}>{article.contenu}</p>
      <div style={{ marginTop: '24px', paddingTop: '14px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/articles" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>&larr; Retour a la liste</Link>
        {user && (
          <button
            onClick={handleDelete}
            style={{ background: '#dc2626', color: 'white', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
          >
            Supprimer (JWT)
          </button>
        )}
      </div>
    </article>
  );
}
