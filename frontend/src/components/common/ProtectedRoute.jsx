// src/components/common/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * Composant pour protéger les routes nécessitant une authentification
 * Supporte maintenant la gestion des rôles (admin, client)
 */
const ProtectedRoute = ({ 
  children, 
  requireAdmin = false, 
  requireClient = false,
  fallbackPath = "/login" 
}) => {
  const { 
    isAuthenticated, 
    isAdmin, 
    isClient, 
    loading,
    user,
    userType 
  } = useAuth();
  
  const location = useLocation();

  // Afficher un spinner pendant la vérification de l'authentification
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600">Vérification de l'authentification...</p>
      </div>
    );
  }

  // Rediriger vers la page de login si non authentifié
  if (!isAuthenticated) {
    console.log('🔒 Route protégée - Utilisateur non authentifié, redirection vers:', fallbackPath);
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  // Vérifier les permissions admin si requises
  if (requireAdmin && !isAdmin) {
    console.warn('🚫 Accès refusé - Route admin requise', {
      userType,
      isAdmin,
      path: location.pathname
    });
    
    // Si l'utilisateur est un client, le rediriger vers la page d'accueil publique
    if (isClient) {
      return <Navigate to="/" replace />;
    }
    
    // Sinon, rediriger vers le login admin
    return <Navigate to="/admin/login" replace />;
  }

  // Vérifier les permissions client si requises
  if (requireClient && !isClient) {
    console.warn('🚫 Accès refusé - Route client requise', {
      userType,
      isClient,
      path: location.pathname
    });
    
    // Si l'utilisateur est un admin, le rediriger vers le dashboard admin
    if (isAdmin) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    
    // Sinon, rediriger vers le login client
    return <Navigate to="/auth/login" replace />;
  }

  // Log de succès d'accès
  console.log('✅ Accès autorisé à la route protégée:', {
    user: user?.email,
    userType,
    requireAdmin,
    requireClient,
    path: location.pathname
  });

  // Rendre les enfants si toutes les vérifications passent
  return children;
};

export default ProtectedRoute;