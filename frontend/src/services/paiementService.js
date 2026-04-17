// src/services/paiementService.js
import api from './api';

class PaiementService {
  
  /**
   * Simule un paiement pour une réservation
   */
  async simulerPaiement(reservationId, montant, modePaiement) {
    try {
      console.log('💰 Simulation de paiement:', {
        reservationId,
        montant,
        modePaiement
      });

      const payload = {
        reservationId,
        montant,
        modePaiement
      };

      const response = await api.post('/api/public/paiement/simuler', payload);

      console.log('✅ Réponse simulation paiement:', response.data);

      // Envoyer l'email de confirmation après un paiement réussi (asynchrone)
      if (response.data.success && response.data.paiement?.statut === 'reussi') {
        this.sendPaymentConfirmationEmail(reservationId).catch(err => {
          console.warn('⚠️ Échec envoi email confirmation paiement:', err);
        });
      }

      return response.data;

    } catch (error) {
      console.error('❌ Erreur simulation paiement:', error);
      
      if (error.code === 'NETWORK_ERROR' || !error.response) {
        throw new Error(
          'Impossible de contacter le serveur. Vérifiez que :\n' +
          '- Le serveur Symfony est démarré\n' +
          '- Le port 8000 est accessible\n' +
          '- La configuration CORS est correcte'
        );
      }

      if (error.response) {
        const resp = error.response;
        console.error('❌ Erreur serveur détaillée:', resp.data);
        
        if (resp.data) {
          if (resp.data.error) {
            throw new Error(resp.data.error);
          }
          if (resp.data.message) {
            throw new Error(resp.data.message);
          }
          throw new Error(JSON.stringify(resp.data));
        }
        throw new Error(`Erreur serveur (${resp.status}).`);
      }

      if (error.message) throw new Error(error.message);
      throw error;
    }
  }

  /**
   * Annule un paiement en attente
   */
  async cancelPendingPayment(reservationId) {
    try {
      console.log('🔄 Annulation paiement en attente:', reservationId);
      
      const response = await api.post('/api/public/paiement/cancel-pending', {
        reservationId
      });
      
      console.log('✅ Paiement annulé:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur annulation paiement:', error);
      // Ne pas propager l'erreur pour ne pas bloquer l'interface
      return { success: false, error: error.message };
    }
  }

  /**
   * Envoie un email de confirmation de paiement
   */
  async sendPaymentConfirmationEmail(reservationId) {
    try {
      console.log('📧 Envoi email confirmation paiement:', reservationId);
      
      const payload = {
        reservationId: reservationId,
        senderEmail: 'sariakaservice@gmail.com'
      };
      
      const response = await api.post('/api/public/paiement/send-payment-confirmation-email', payload);
      
      console.log('✅ Email de confirmation de paiement envoyé:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur envoi email confirmation paiement:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Récupère les informations d'un paiement
   */
  async getPaiement(id) {
    try {
      console.log('🔍 Récupération paiement ID:', id);
      
      const response = await api.get(`/api/public/paiement/${id}`);
      
      console.log('✅ Paiement récupéré:', response.data);
      
      return response.data;
      
    } catch (error) {
      console.error('❌ Erreur récupération paiement:', error);
      throw error;
    }
  }

  /**
   * Récupère le paiement d'une réservation
   */
  async getPaiementByReservation(reservationId) {
    try {
      console.log('🔍 Récupération paiement pour réservation:', reservationId);
      
      const response = await api.get(`/api/public/reservations/${reservationId}/paiement`);
      
      console.log('✅ Paiement réservation récupéré:', response.data);
      
      return response.data;
      
    } catch (error) {
      console.error('❌ Erreur récupération paiement réservation:', error);
      throw error;
    }
  }

  /**
   * Valide les données de paiement
   */
  validatePaiementData(data) {
    const errors = [];

    if (!data.reservationId) {
      errors.push('L\'ID de réservation est requis');
    }

    if (!data.montant || isNaN(data.montant) || data.montant <= 0) {
      errors.push('Le montant doit être un nombre positif');
    }

    if (!data.modePaiement) {
      errors.push('Le mode de paiement est requis');
    }

    const modesValides = ['carte_credit', 'virement', 'especes', 'mobile_money'];
    if (data.modePaiement && !modesValides.includes(data.modePaiement)) {
      errors.push('Mode de paiement non valide');
    }

    return errors;
  }

  /**
   * Formate les données de paiement pour l'API
   */
  formatPaiementData(formData, reservation, modePaiement) {
    return {
      reservationId: reservation.id,
      montant: reservation.montantTotal || reservation.details?.montantTotal || reservation.total,
      modePaiement: modePaiement
    };
  }

  /**
   * Obtient le libellé du mode de paiement
   */
  getModePaiementLabel(mode) {
    const labels = {
      'carte_credit': 'Carte de crédit',
      'virement': 'Virement bancaire',
      'especes': 'Espèces',
      'mobile_money': 'Mobile Money'
    };
    
    return labels[mode] || mode;
  }

  /**
   * Obtient la classe CSS pour le statut du paiement
   */
  getStatutClass(statut) {
    const classes = {
      'reussi': 'bg-green-100 text-green-800 border-green-200',
      'en_attente': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'echoue': 'bg-red-100 text-red-800 border-red-200'
    };
    
    return classes[statut] || 'bg-gray-100 text-gray-800 border-gray-200';
  }

  /**
   * Obtient le libellé du statut du paiement
   */
  getStatutLabel(statut) {
    const labels = {
      'reussi': 'Réussi',
      'en_attente': 'En attente',
      'echoue': 'Échoué'
    };
    
    return labels[statut] || statut;
  }
}

export default new PaiementService();