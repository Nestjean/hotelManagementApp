// src/components/common/ProtectedClientRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useClientAuth } from '../../contexts/ClientAuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedClientRoute = ({ children }) => {
  const { isAuthenticated, loading } = useClientAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600">Vérification de l'authentification client...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('🔒 Route client - Utilisateur non authentifié, redirection vers login client');
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedClientRoute;