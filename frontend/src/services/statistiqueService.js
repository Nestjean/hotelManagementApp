// src/services/statistiqueService.js
import api from './api';

class StatistiqueService {
  /**
   * Récupère toutes les statistiques
   * @param {string} period - Période (month, week, year)
   * @returns {Promise} Données statistiques
   */
  async getStatistiques(period = 'month') {
    try {
      console.log('📊 Chargement des statistiques...', { period });
      
      const response = await api.get(`/api/admin/statistiques?period=${period}`);
      
      if (response.data.success) {
        console.log('✅ Statistiques chargées avec succès');
        return response.data;
      } else {
        throw new Error(response.data.error || 'Erreur lors du chargement des statistiques');
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des statistiques:', error);
      throw error;
    }
  }

  /**
   * Formate les données pour les graphiques
   */
  formatChartData(stats, chartType) {
    if (!stats?.data) return [];

    switch (chartType) {
      case 'reservations':
        return stats.data.evolutions?.reservations || [];
      
      case 'revenus':
        return stats.data.evolutions?.revenus || [];
      
      case 'repartition-chambres':
        return stats.data.repartitions?.chambres || [];
      
      case 'statuts-reservations':
        return stats.data.repartitions?.statutsReservations || [];
      
      default:
        return [];
    }
  }
}

export default new StatistiqueService();