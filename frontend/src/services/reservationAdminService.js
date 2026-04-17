import api from './api';

class ReservationAdminService {
  /**
   * Récupère toutes les réservations avec les informations de paiement
   */
  async getAllReservations() {
    try {
      const response = await api.get('/api/admin/reservations');
      
      // Si l'API ne retourne pas les paiements, on les récupère séparément
      const reservations = response.data.data || [];
      
      // Pour chaque réservation, récupérer les infos de paiement
      const reservationsWithPaiements = await Promise.all(
        reservations.map(async (reservation) => {
          try {
            const paiementResponse = await api.get(`/api/public/reservations/${reservation.id}/paiement`);
            return {
              ...reservation,
              paiement: paiementResponse.data.data
            };
          } catch (error) {
            // Si pas de paiement trouvé, on garde la réservation sans info paiement
            return {
              ...reservation,
              paiement: null
            };
          }
        })
      );
      
      return {
        ...response.data,
        data: reservationsWithPaiements
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      throw error;
    }
  }

  /**
   * Récupère une réservation spécifique
   */
  async getReservation(id) {
    try {
      const response = await api.get(`/api/admin/reservations/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la réservation ${id}:`, error);
      throw error;
    }
  }

  /**
   * Met à jour le statut d'une réservation
   */
  async updateReservationStatus(id, status) {
    try {
      const response = await api.put(`/api/admin/reservations/${id}`, { statut: status });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la réservation ${id}:`, error);
      throw error;
    }
  }

  /**
   * Supprime une réservation
   */
  async deleteReservation(id) {
    try {
      const response = await api.delete(`/api/admin/reservations/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la réservation ${id}:`, error);
      throw error;
    }
  }

  /**
   * Recherche des réservations
   */
  async searchReservations(query) {
    try {
      // Implémentation de la recherche si disponible dans l'API
      const response = await api.get('/api/admin/reservations');
      const allReservations = response.data.data || [];
      
      if (!query) return allReservations;

      const searchTerm = query.toLowerCase();
      return allReservations.filter(reservation => 
        reservation.client?.nom?.toLowerCase().includes(searchTerm) ||
        reservation.client?.prenom?.toLowerCase().includes(searchTerm) ||
        reservation.chambre?.numero?.toString().includes(searchTerm) ||
        reservation.statut?.toLowerCase().includes(searchTerm)
      );
    } catch (error) {
      console.error('Erreur lors de la recherche des réservations:', error);
      throw error;
    }
  }
}

export default new ReservationAdminService();