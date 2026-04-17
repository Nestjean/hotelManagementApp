// src/services/api.js
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

console.log('🔧 API Configuration:', {
  baseURL: API_BASE_URL,
  env: import.meta.env.MODE
});

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // CORRECTION : Retirer withCredentials qui peut causer des problèmes CORS
  // withCredentials: true,
});

/**
 * Récupère le token approprié selon le contexte
 */
function getStoredToken() {
  try {
    // Vérifier d'abord si on est dans un contexte admin
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken && adminToken !== 'undefined' && adminToken !== 'null') {
      console.log('🔑 Token admin trouvé');
      return { token: adminToken, type: 'admin' };
    }

    // Sinon vérifier le token client
    const clientToken = localStorage.getItem('clientToken');
    if (clientToken && clientToken !== 'undefined' && clientToken !== 'null') {
      console.log('🔑 Token client trouvé');
      return { token: clientToken, type: 'client' };
    }
    
    console.log('⚠️ Aucun token valide trouvé');
    return null;
  } catch (e) {
    console.error('❌ Erreur getStoredToken:', e);
    return null;
  }
}

/**
 * Initialise l'authentification au chargement
 */
function initializeAuth() {
  const tokenData = getStoredToken();

  console.log('🔄 Initialisation auth au chargement:', {
    hasToken: !!tokenData,
    type: tokenData?.type
  });

  if (tokenData) {
    api.defaults.headers.common['Authorization'] = `Bearer ${tokenData.token}`;
    console.log(`✅ Token ${tokenData.type} initial configuré dans axios`);
  } else {
    // CORRECTION : S'assurer qu'aucun header Authorization n'est présent sans token
    delete api.defaults.headers.common['Authorization'];
  }
}

// Initialiser au chargement du module
initializeAuth();

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // CORRECTION : Ne pas envoyer de token pour les routes publiques
    const publicRoutes = [
      '/api/client/login',
      '/api/client/register',
      '/api/admin/login'
    ];
    
    const isPublicRoute = publicRoutes.some(route => 
      config.url.includes(route)
    );

    if (isPublicRoute) {
      console.log('🌐 Route publique - pas de token');
      delete config.headers.Authorization;
    } else {
      // Pour les routes protégées, inclure le token approprié
      const tokenData = getStoredToken();
      if (tokenData) {
        config.headers.Authorization = `Bearer ${tokenData.token}`;
        console.log(`🔐 Token ${tokenData.type} ajouté à la requête: ${config.url}`);
      } else {
        console.log('⚠️ Aucun token disponible pour la route protégée:', config.url);
        // Ne pas envoyer de header Authorization vide
        delete config.headers.Authorization;
      }
    }

    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Response error:', error);

    // CORRECTION : Gestion spécifique des erreurs de redirection
    if (error.code === 'ERR_TOO_MANY_REDIRECTS') {
      error.message = 'Erreur de redirection - Vérifiez la configuration serveur';
      console.error('🔄 Boucle de redirection détectée');
      
      // Supprimer le token potentiellement invalide
      const tokenData = getStoredToken();
      if (tokenData) {
        console.log('🗑️ Suppression du token potentiellement invalide');
        if (tokenData.type === 'admin') {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
        } else {
          localStorage.removeItem('clientToken');
          localStorage.removeItem('clientUser');
        }
        delete api.defaults.headers.common['Authorization'];
      }
    }

    if (error.code === 'ECONNABORTED') {
      error.message = 'Timeout - Vérifiez que le serveur Symfony est démarré';
    }

    if (!error.response) {
      if (error.code !== 'ERR_TOO_MANY_REDIRECTS') {
        error.message = 'Erreur réseau - Serveur inaccessible';
      }
    }

    if (error.response?.status === 401) {
      console.warn('🔒 401 - Token invalide ou expiré');
      // Supprimer les tokens invalides
      const tokenData = getStoredToken();
      if (tokenData) {
        if (tokenData.type === 'admin') {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
        } else {
          localStorage.removeItem('clientToken');
          localStorage.removeItem('clientUser');
        }
        delete api.defaults.headers.common['Authorization'];
      }
    }

    // CORRECTION : Gestion spécifique des erreurs 404
    if (error.response?.status === 404) {
      console.warn('🔍 404 - Route non trouvée:', error.config.url);
      error.message = `Route non trouvée: ${error.config.url}`;
    }

    return Promise.reject(error);
  }
);

export default api;