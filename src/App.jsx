import React from 'react';
import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Accueil from './pages/Accueil';
import ArticleList from './pages/ArticleList';
import ArticleDetail from './pages/ArticleDetail';
import ArticleCreate from './pages/ArticleCreate';
import APropos from './pages/APropos';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      {/* Sans cette route parente, il faudrait copier-coller <Navbar /> dans chaque page ! */}
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Accueil />} />
        <Route path="articles" element={<ArticleList />} />
        <Route path="articles/:id" element={<ArticleDetail />} />
        {/* Route privee : redirige vers /login si state.auth.user est null */}
        <Route path="nouveau" element={<ProtectedRoute><ArticleCreate /></ProtectedRoute>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="a-propos" element={<APropos />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
