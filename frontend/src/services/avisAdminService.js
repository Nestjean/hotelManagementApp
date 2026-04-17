// src/services/avisAdminService.js
import api from './api';

class AvisAdminService {
  /**
   * Récupère tous les avis
   */
  async getAllAvis() {
    try {
      console.log('📋 Récupération de tous les avis');
      const response = await api.get('/api/admin/avis');
      
      if (response.data.success) {
        console.log('✅ Avis récupérés avec succès', { count: response.data.data.length });
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors de la récupération des avis');
      }
    } catch (error) {
      console.error('❌ Erreur dans avisAdminService.getAllAvis:', error);
      this.handleError(error);
    }
  }

  /**
   * Filtre les avis par statut
   */
  async getAvisByStatus(status) {
    try {
      console.log('🔍 Filtrage des avis par statut:', status);
      
      let endpoint = '/api/admin/avis';
      if (status !== 'all') {
        endpoint = `/api/admin/avis/filter/${status}`;
      }

      const response = await api.get(endpoint);
      
      if (response.data.success) {
        console.log('✅ Avis filtrés récupérés', { 
          status, 
          count: response.data.data.length 
        });
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors du filtrage des avis');
      }
    } catch (error) {
      console.error('❌ Erreur dans avisAdminService.getAvisByStatus:', error);
      this.handleError(error);
    }
  }

  /**
   * Met à jour le statut d'un avis
   */
  async updateAvisStatus(id, status) {
    try {
      console.log('📝 Mise à jour du statut d\'un avis', { id, status });
      
      const validStatuses = ['en_attente', 'approuve', 'rejete'];
      if (!validStatuses.includes(status)) {
        throw new Error('Statut de modération invalide');
      }

      const response = await api.put(`/api/admin/avis/${id}`, {
        statutModeration: status
      });

      if (response.data.success) {
        console.log('✅ Statut de l\'avis mis à jour', { id, status });
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors de la mise à jour de l\'avis');
      }
    } catch (error) {
      console.error('❌ Erreur dans avisAdminService.updateAvisStatus:', error);
      this.handleError(error);
    }
  }

  /**
   * Supprime un avis
   */
  async deleteAvis(id) {
    try {
      console.log('🗑️ Suppression d\'un avis', { id });
      
      const response = await api.delete(`/api/admin/avis/${id}`);

      if (response.data.success) {
        console.log('✅ Avis supprimé', { id });
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors de la suppression de l\'avis');
      }
    } catch (error) {
      console.error('❌ Erreur dans avisAdminService.deleteAvis:', error);
      this.handleError(error);
    }
  }

  /**
   * Récupère les détails d'un avis
   */
  async getAvisDetails(id) {
    try {
      console.log('📋 Récupération des détails d\'un avis', { id });
      
      const response = await api.get(`/api/admin/avis/${id}`);

      if (response.data.success) {
        console.log('✅ Détails de l\'avis récupérés', { id });
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors de la récupération des détails de l\'avis');
      }
    } catch (error) {
      console.error('❌ Erreur dans avisAdminService.getAvisDetails:', error);
      this.handleError(error);
    }
  }

  /**
   * Gestion centralisée des erreurs
   */
  handleError(error) {
    console.error('🔧 Gestion d\'erreur avisAdminService:', {
      code: error.code,
      status: error.response?.status,
      message: error.message,
      responseData: error.response?.data
    });

    if (error.code === 'NETWORK_ERROR' || !error.response) {
      throw new Error(
        'Impossible de contacter le serveur. Vérifiez que :\n' +
        '- Le serveur Symfony est démarré\n' +
        '- Le port 8000 est accessible\n' +
        '- La configuration CORS est correcte'
      );
    }

    if (error.response?.status === 401) {
      throw new Error('Session expirée - Veuillez vous reconnecter');
    }

    if (error.response?.status === 403) {
      throw new Error('Accès non autorisé - Droits insuffisants');
    }

    if (error.response?.status === 404) {
      throw new Error('Avis non trouvé');
    }

    if (error.response?.status === 500) {
      const serverError = error.response.data;
      if (serverError?.error) {
        throw new Error(`Erreur serveur: ${serverError.error}`);
      }
      throw new Error('Erreur interne du serveur');
    }

    // Message d'erreur personnalisé du serveur
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }

    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }

    throw new Error(error.message || 'Erreur inconnue lors de l\'opération');
  }

  /**
   * Utilitaires pour formater les données
   */
  formatAvisData(avis) {
    return avis.map(item => ({
      id: item.id,
      note: item.note,
      commentaire: item.commentaire,
      dateAvis: item.dateAvis,
      statutModeration: item.statutModeration,
      client: {
        id: item.client?.id,
        nom: item.client?.nom || 'Client inconnu',
        prenom: item.client?.prenom || '',
        email: item.client?.email || 'Email non disponible'
      },
      hotel: {
        id: item.hotel?.id,
        nom: item.hotel?.nom || 'Hôtel inconnu'
      }
    }));
  }

  /**
   * Traduit les statuts pour l'affichage
   */
  getStatusDisplay(status) {
    const statusMap = {
      'en_attente': { text: 'En attente', color: 'yellow' },
      'approuve': { text: 'Approuvé', color: 'green' },
      'rejete': { text: 'Rejeté', color: 'red' }
    };
    return statusMap[status] || { text: status, color: 'gray' };
  }

  /**
   * Génère les étoiles pour la note
   */
  renderRatingStars(rating) {
    const fullStars = '★'.repeat(rating);
    const emptyStars = '☆'.repeat(5 - rating);
    return fullStars + emptyStars;
  }
}

export default new AvisAdminService();