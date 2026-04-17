import api from './api';

/**
 * Service de gestion des clients
 * Gère toutes les opérations liées aux clients
 */
class ClientService {
  /**
   * Récupère tous les clients
   * @returns {Promise<Object>} Clients et métadonnées
   */
  async getClients() {
    try {
      const response = await api.get('/admin/clients');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du chargement des clients');
    }
  }

  /**
   * Recherche des clients en temps réel
   * @param {string} query - Terme de recherche
   * @returns {Promise<Array>} Clients correspondants
   */
  async searchClients(query) {
    try {
      const response = await api.get('/admin/clients/search', {
        params: { query }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la recherche des clients');
    }
  }

  /**
   * Récupère un client par son ID
   * @param {number} id - ID du client
   * @returns {Promise<Object>} Données du client
   */
  async getClientById(id) {
    try {
      const response = await api.get(`/admin/clients/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du chargement du client');
    }
  }

  /**
   * Met à jour un client existant
   * @param {number} id - ID du client
   * @param {Object} clientData - Nouvelles données
   * @returns {Promise<Object>} Client mis à jour
   */
  async updateClient(id, clientData) {
    try {
      const response = await api.put(`/admin/clients/${id}`, clientData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la mise à jour du client');
    }
  }

  /**
   * Supprime un client
   * @param {number} id - ID du client
   * @returns {Promise<Object>} Résultat de la suppression
   */
  async deleteClient(id) {
    try {
      const response = await api.delete(`/admin/clients/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la suppression du client');
    }
  }
}

export default new ClientService();