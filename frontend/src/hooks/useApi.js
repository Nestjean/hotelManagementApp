import { useState, useCallback } from 'react';
import api from '../services/api';

/**
 * Hook personnalisé pour les appels API
 * Gestion avancée des requêtes HTTP avec état de chargement et erreurs
 */
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  /**
   * Exécute une requête API avec gestion d'erreurs
   * @param {Function} apiCall - Fonction d'appel API (api.get, api.post, etc.)
   * @param {...any} args - Arguments à passer à la fonction API
   * @returns {Promise} Résultat de l'appel API
   */
  const callApi = useCallback(async (apiCall, ...args) => {
    setLoading(true);
    setError(null);
    setData(null);
    
    try {
      const result = await apiCall(...args);
      setData(result.data);
      return result;
    } catch (err) {
      // Gestion avancée des erreurs
      let message = 'Une erreur est survenue';
      
      if (err.response) {
        // Erreur avec réponse du serveur
        const serverError = err.response.data;
        
        if (serverError.error) {
          message = serverError.error;
        } else if (serverError.message) {
          message = serverError.message;
        } else if (typeof serverError === 'string') {
          message = serverError;
        } else if (serverError.details && Array.isArray(serverError.details)) {
          message = serverError.details.join(', ');
        }
        
        // Log détaillé pour le débogage
        console.error(`❌ API Error [${err.response.status}]:`, {
          url: err.config?.url,
          method: err.config?.method,
          status: err.response.status,
          error: serverError
        });
      } else if (err.request) {
        // Erreur réseau
        message = 'Erreur de connexion au serveur';
        console.error('🌐 Network Error:', err.message);
      } else {
        // Erreur de configuration
        message = err.message || 'Erreur de configuration';
        console.error('⚙️ Config Error:', err.message);
      }
      
      setError({
        message,
        status: err.response?.status,
        code: err.code,
        originalError: err
      });
      
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== MÉTHODES HTTP PRINCIPALES ====================

  /**
   * Requête GET
   * @param {string} url - URL de la requête
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const get = useCallback(async (url, config = {}) => {
    const response = await callApi(api.get, url, config);
    return response.data;
  }, [callApi]);

  /**
   * Requête POST
   * @param {string} url - URL de la requête
   * @param {Object} data - Données à envoyer
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const post = useCallback(async (url, data = {}, config = {}) => {
    const response = await callApi(api.post, url, data, config);
    return response.data;
  }, [callApi]);

  /**
   * Requête PUT
   * @param {string} url - URL de la requête
   * @param {Object} data - Données à envoyer
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const put = useCallback(async (url, data = {}, config = {}) => {
    const response = await callApi(api.put, url, data, config);
    return response.data;
  }, [callApi]);

  /**
   * Requête PATCH
   * @param {string} url - URL de la requête
   * @param {Object} data - Données à envoyer
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const patch = useCallback(async (url, data = {}, config = {}) => {
    const response = await callApi(api.patch, url, data, config);
    return response.data;
  }, [callApi]);

  /**
   * Requête DELETE
   * @param {string} url - URL de la requête
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const del = useCallback(async (url, config = {}) => {
    const response = await callApi(api.delete, url, config);
    return response.data;
  }, [callApi]);

  // ==================== MÉTHODES UTILITAIRES ====================

  /**
   * Réinitialise l'erreur
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Réinitialise toutes les données et états
   */
  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  /**
   * Réinitialise uniquement les données
   */
  const clearData = useCallback(() => {
    setData(null);
  }, []);

  /**
   * Définit manuellement une erreur
   * @param {string|Object} error - Message d'erreur ou objet d'erreur
   */
  const setManualError = useCallback((error) => {
    if (typeof error === 'string') {
      setError({ message: error });
    } else {
      setError(error);
    }
  }, []);

  /**
   * Définit manuellement les données
   * @param {any} newData - Nouvelles données à définir
   */
  const setManualData = useCallback((newData) => {
    setData(newData);
  }, []);

  /**
   * Vérifie si l'erreur est de type réseau
   * @returns {boolean} True si c'est une erreur réseau
   */
  const isNetworkError = useCallback(() => {
    return error?.originalError?.request && !error?.originalError?.response;
  }, [error]);

  /**
   * Vérifie si l'erreur est une erreur serveur (4xx, 5xx)
   * @returns {boolean} True si c'est une erreur serveur
   */
  const isServerError = useCallback(() => {
    return error?.originalError?.response;
  }, [error]);

  /**
   * Vérifie si l'erreur est une erreur d'authentification (401, 403)
   * @returns {boolean} True si c'est une erreur d'authentification
   */
  const isAuthError = useCallback(() => {
    const status = error?.status;
    return status === 401 || status === 403;
  }, [error]);

  /**
   * Retourne le code de statut HTTP de l'erreur
   * @returns {number|null} Code de statut HTTP
   */
  const getErrorStatus = useCallback(() => {
    return error?.status || null;
  }, [error]);

  /**
   * Retourne le message d'erreur formaté
   * @returns {string} Message d'erreur
   */
  const getErrorMessage = useCallback(() => {
    return error?.message || 'Une erreur inconnue est survenue';
  }, [error]);

  // ==================== MÉTHODES DE REQUÊTES SPÉCIFIQUES ====================

  /**
   * Télécharge un fichier (pour les réponses blob)
   * @param {string} url - URL de téléchargement
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données du fichier
   */
  const download = useCallback(async (url, config = {}) => {
    const responseConfig = {
      ...config,
      responseType: 'blob'
    };
    const response = await callApi(api.get, url, responseConfig);
    return response.data;
  }, [callApi]);

  /**
   * Upload un fichier avec FormData
   * @param {string} url - URL d'upload
   * @param {FormData} formData - Données du formulaire avec fichier
   * @param {Object} config - Configuration Axios
   * @returns {Promise} Données de la réponse
   */
  const upload = useCallback(async (url, formData, config = {}) => {
    const uploadConfig = {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers
      }
    };
    const response = await callApi(api.post, url, formData, uploadConfig);
    return response.data;
  }, [callApi]);

  /**
   * Exécute plusieurs requêtes en parallèle
   * @param {Array} requests - Tableau de promesses API
   * @returns {Promise} Résultats de toutes les requêtes
   */
  const all = useCallback(async (requests) => {
    setLoading(true);
    setError(null);
    setData(null);
    
    try {
      const results = await Promise.all(requests);
      setData(results.map(result => result.data));
      return results;
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Erreur lors des requêtes multiples';
      setError({ message, originalError: err });
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== EXPORT DES FONCTIONNALITÉS ====================

  return {
    // États principaux
    loading,
    error,
    data,
    
    // Méthodes HTTP de base (existantes)
    get,
    post,
    put,
    delete: del,
    
    // Nouvelles méthodes HTTP
    patch,
    
    // Méthodes utilitaires (clearError existante)
    clearError,
    reset,
    clearData,
    setManualError,
    setManualData,
    
    // Méthodes de vérification d'erreurs
    isNetworkError,
    isServerError,
    isAuthError,
    getErrorStatus,
    getErrorMessage,
    
    // Méthodes spécialisées
    download,
    upload,
    all,
    
    // Alias pour la compatibilité
    isLoading: loading,
    apiError: error,
    responseData: data
  };
};

/**
 * Hook spécialisé pour les opérations CRUD sur une ressource spécifique
 * @param {string} baseUrl - URL de base pour la ressource
 * @returns {Object} Méthodes CRUD spécialisées
 */
export const useResource = (baseUrl) => {
  const { get, post, put, delete: del, patch, loading, error, data } = useApi();

  const list = useCallback(async (config = {}) => {
    return await get(baseUrl, config);
  }, [baseUrl, get]);

  const create = useCallback(async (itemData, config = {}) => {
    return await post(baseUrl, itemData, config);
  }, [baseUrl, post]);

  const read = useCallback(async (id, config = {}) => {
    return await get(`${baseUrl}/${id}`, config);
  }, [baseUrl, get]);

  const update = useCallback(async (id, itemData, config = {}) => {
    return await put(`${baseUrl}/${id}`, itemData, config);
  }, [baseUrl, put]);

  const partialUpdate = useCallback(async (id, itemData, config = {}) => {
    return await patch(`${baseUrl}/${id}`, itemData, config);
  }, [baseUrl, patch]);

  const remove = useCallback(async (id, config = {}) => {
    return await del(`${baseUrl}/${id}`, config);
  }, [baseUrl, del]);

  return {
    // États
    loading,
    error,
    data,
    
    // Opérations CRUD
    list,
    create,
    read,
    update,
    partialUpdate,
    remove,
    
    // Alias pour la compatibilité
    getAll: list,
    getById: read,
    delete: remove
  };
};

export default useApi;