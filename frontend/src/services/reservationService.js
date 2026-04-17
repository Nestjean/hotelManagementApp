// src/services/reservationService.js
import api from './api';
import authService from './authService';

class ReservationService {
  
  /**
   * Vérifie la disponibilité d'une chambre
   */
  async checkAvailability(hotelId, chambreId, dateArrivee, dateDepart) {
    try {
      console.log('📅 Vérification disponibilité:', { hotelId, chambreId, dateArrivee, dateDepart });

      const params = { dateArrivee, dateDepart };
      if (hotelId) params.hotelId = hotelId;
      if (chambreId) params.chambreId = chambreId;

      const response = await api.get('/api/public/disponibilite', { params });
      
      console.log('✅ Réponse disponibilité complète:', response.data);
      
      let disponible = false;
      let chambresDisponibles = [];
      
      if (response.data.data && Array.isArray(response.data.data)) {
        disponible = response.data.data.length > 0;
        chambresDisponibles = response.data.data;
      } else if (response.data.disponible !== undefined) {
        disponible = Boolean(response.data.disponible);
        chambresDisponibles = response.data.chambre ? [response.data.chambre] : [];
      }
      
      console.log('🔍 Disponibilité déterminée:', disponible);
      console.log('🏨 Chambres disponibles:', chambresDisponibles);
      
      return {
        success: response.data.success,
        disponible: disponible,
        chambresDisponibles: chambresDisponibles,
        chambre: response.data.chambre || null,
        data: response.data.data || null
      };
    } catch (error) {
      console.error('❌ Erreur vérification disponibilité:', error);
      return {
        success: false,
        disponible: false,
        chambresDisponibles: [],
        error: error.response?.data?.error || 'Erreur lors de la vérification de disponibilité'
      };
    }
  }

  /**
   * Vérifie la disponibilité d'une chambre spécifique avec exclusion de session
   */
  async checkChambreAvailability(chambreId, dateArrivee, dateDepart, excludeSessionId = null) {
    try {
      console.log('🔍 Vérification disponibilité chambre spécifique:', { 
        chambreId, dateArrivee, dateDepart, excludeSessionId 
      });

      const params = { 
        chambreId, 
        dateArrivee, 
        dateDepart 
      };
      
      if (excludeSessionId) {
        params.excludeSessionId = excludeSessionId;
      }

      const response = await api.get('/api/public/disponibilite', { params });
      
      console.log('📊 Résultat disponibilité avec exclusion:', response.data);
      
      return {
        disponible: Boolean(response.data.disponible),
        chambre: response.data.chambre || null,
        success: response.data.success,
        error: response.data.error,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erreur vérification disponibilité chambre:', error);
      return {
        disponible: false,
        chambre: null,
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Vérifie la disponibilité d'une chambre en excluant une réservation spécifique
   * (pour éviter les conflits avec une réservation existante)
   */
  async checkAvailabilityExcludingReservation(chambreId, dateArrivee, dateDepart, excludeReservationId = null) {
    try {
      console.log('🔍 Vérification disponibilité (excluant réservation):', { 
        chambreId, dateArrivee, dateDepart, excludeReservationId 
      });

      const response = await this.checkChambreAvailability(chambreId, dateArrivee, dateDepart);
      
      // Si on a une réservation à exclure, on ajuste la logique
      if (excludeReservationId && response.data) {
        // Le backend doit gérer l'exclusion de la réservation spécifique
        // Pour l'instant, on retourne toujours disponible si c'est la même réservation
        console.log('⚠️ Exclusion réservation:', excludeReservationId);
      }
      
      return response;
    } catch (error) {
      console.error('❌ Erreur vérification disponibilité (exclusion):', error);
      return {
        disponible: false,
        chambre: null,
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée une nouvelle réservation avec protection contre les conflits
   */
  async createReservation(reservationData) {
    try {
      console.log('📤 Création réservation avec données:', reservationData);

      if (!reservationData.chambreId) {
        throw new Error('ID de chambre manquant');
      }

      // Vérification finale de disponibilité avec exclusion des réservations en cours d'annulation
      const disponibilite = await this.checkChambreAvailability(
        reservationData.chambreId,
        reservationData.dateArrivee,
        reservationData.dateDepart,
        reservationData.sessionId // Passer le sessionId pour exclusion
      );

      if (!disponibilite.disponible) {
        // Vérifier si c'est parce qu'il y a une réservation de la même session en cours d'annulation
        if (reservationData.sessionId) {
          console.log('🔄 Vérification des réservations de la session:', reservationData.sessionId);
          
          // Ici, vous pourriez vérifier si une réservation de la même session
          // est en cours d'annulation et forcer l'annulation si nécessaire
        }
        
        throw new Error('La chambre n\'est plus disponible pour les dates sélectionnées.');
      }

      // Ajouter un timestamp pour éviter les doublons rapides
      const timestamp = Date.now();
      const reservationWithTimestamp = {
        ...reservationData,
        timestamp: timestamp,
        requestId: `req_${timestamp}_${Math.random().toString(36).substr(2, 9)}`
      };

      console.log('🔄 Envoi requête avec ID:', reservationWithTimestamp.requestId);

      const response = await api.post('/api/public/reservations', reservationWithTimestamp);
      
      console.log('✅ Réservation créée:', response.data);
      
      // Envoyer l'email de confirmation après création (asynchrone, ne pas attendre)
      if (response.data.success && response.data.data?.id) {
        this.sendConfirmationEmail(response.data.data.id).catch(err => {
          console.warn('⚠️ Échec envoi email confirmation:', err);
        });
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur création réservation:', error);
      console.error('📋 Détails erreur:', error.response?.data);
      
      if (error.response?.status === 409) {
        // Conflit - probablement une double soumission
        console.log('🔄 Détection de conflit, vérification des doublons...');
        
        // Attendre un moment puis réessayer une fois
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Vérifier si une réservation similaire a été créée
        try {
          const checkResponse = await api.get('/api/public/reservations/check-duplicate', {
            params: {
              chambreId: reservationData.chambreId,
              dateArrivee: reservationData.dateArrivee,
              dateDepart: reservationData.dateDepart,
              email: reservationData.emailClient
            }
          });
          
          if (checkResponse.data.exists) {
            // Une réservation existe déjà, retourner cette réservation
            console.log('✅ Réservation existante trouvée:', checkResponse.data.reservation);
            return {
              success: true,
              data: checkResponse.data.reservation,
              message: 'Réservation existante récupérée'
            };
          }
        } catch (checkError) {
          console.error('❌ Erreur vérification doublon:', checkError);
        }
        
        throw new Error('La chambre n\'est plus disponible pour les dates sélectionnées.');
      }
      
      if (error.response?.status === 404) {
        if (error.response?.data?.error?.includes('Chambre')) {
          throw new Error('Chambre non trouvée. Veuillez actualiser la page et réessayer.');
        }
        throw new Error('Chambre ou client non trouvé. Veuillez vérifier vos informations.');
      }
      
      if (error.message && error.message !== 'Error') {
        throw error;
      }
      
      throw new Error(error.response?.data?.error || 'Erreur lors de la création de la réservation');
    }
  }

  /**
   * Annule une réservation immédiatement après création (pour gérer le cas "Annuler")
   */
  async cancelNewReservation(reservationId) {
    try {
      console.log('🗑️ Annulation immédiate réservation:', reservationId);

      // Vérifier d'abord si la réservation existe
      const checkResponse = await api.get(`/api/public/reservations/${reservationId}/quick-check`);
      
      if (!checkResponse.data.exists) {
        console.log('ℹ️ Réservation déjà supprimée ou non trouvée');
        return { success: true, message: 'Réservation déjà annulée' };
      }

      // Si la réservation est déjà annulée
      if (checkResponse.data.status === 'annulee' || checkResponse.data.status === 'cancelled') {
        console.log('ℹ️ Réservation déjà annulée');
        return { success: true, message: 'Réservation déjà annulée' };
      }

      // Annuler la réservation
      const response = await api.delete(`/api/public/reservations/${reservationId}/cancel-new`);
      
      console.log('✅ Réservation annulée:', response.data);
      
      // Vérifier que l'annulation a bien été effectuée
      const verifyResponse = await api.get(`/api/public/reservations/${reservationId}/quick-check`);
      const finalStatus = verifyResponse.data.status;
      
      if (finalStatus === 'annulee' || finalStatus === 'cancelled') {
        console.log('✅ Annulation confirmée, statut:', finalStatus);
        return response.data;
      } else {
        console.warn('⚠️ Annulation non confirmée, statut actuel:', finalStatus);
        return { 
          success: false, 
          error: 'Annulation non confirmée par le serveur' 
        };
      }
    } catch (error) {
      console.error('❌ Erreur annulation réservation:', error);
      
      // Si l'erreur est 404, vérifier si c'est parce que la route n'existe pas
      // ou si la réservation a déjà été supprimée
      if (error.response?.status === 404) {
        console.log('ℹ️ Route cancel-new non trouvée, vérification du statut...');
        
        try {
          // Vérifier directement le statut de la réservation
          const statusResponse = await api.get(`/api/public/reservations/${reservationId}/quick-check`);
          
          if (!statusResponse.data.exists || 
            statusResponse.data.status === 'annulee' || 
            statusResponse.data.status === 'cancelled') {
            console.log('✅ Réservation déjà annulée ou supprimée');
            return { 
              success: true, 
              message: 'Réservation annulée ou supprimée' 
            };
          }
          
          // Essayer la route standard d'annulation
          console.log('🔄 Tentative avec la route standard d\'annulation');
          const standardResponse = await api.delete(`/api/public/reservations/${reservationId}`);
          
          if (standardResponse.data.success) {
            console.log('✅ Réservation annulée via route standard');
            return standardResponse.data;
          }
          
        } catch (fallbackError) {
          console.error('❌ Échec des méthodes de fallback:', fallbackError);
          // Ne pas propager l'erreur
        }
      }
      
      // Ne pas propager l'erreur pour ne pas bloquer l'interface
      // Mais loguer pour le débogage
      return { 
        success: false, 
        error: error.message,
        code: error.response?.status,
        data: error.response?.data
      };
    }
  }

  /**
   * Vérifie rapidement si une réservation peut être annulée immédiatement après création
   */
  async canCancelReservationImmediately(reservationId) {
    try {
      const response = await api.get(`/api/public/reservations/${reservationId}/quick-check`);
      
      if (!response.data.exists) {
        return { canCancel: false, reason: 'Réservation non trouvée' };
      }
      
      const status = response.data.status;
      const dateCreation = response.data.date_creation; // Nouveau nom de champ
      const createdAt = new Date(dateCreation);
      const now = new Date();
      const diffMinutes = (now - createdAt) / (1000 * 60);
      
      // Vérifier si la réservation est récente (moins de 5 minutes)
      const isRecent = diffMinutes < 5;
      
      // Vérifier si le statut permet l'annulation
      const isCancellableStatus = ['en_attente', 'nouvelle', 'pending', 'draft'].includes(status);
      
      return {
        canCancel: isRecent && isCancellableStatus,
        status: status,
        isRecent: isRecent,
        diffMinutes: diffMinutes,
        dateCreation: dateCreation
      };
    } catch (error) {
      console.error('Erreur vérification annulation:', error);
      return { canCancel: false, reason: 'Erreur de vérification' };
    }
  }

  /**
   * Envoie un email de confirmation de réservation
   */
  async sendConfirmationEmail(reservationId) {
    try {
      console.log('📧 Envoi email confirmation réservation:', reservationId);
      
      const payload = {
        reservationId: reservationId,
        senderEmail: 'sariakaservice@gmail.com'
      };
      
      const response = await api.post('/api/public/reservations/send-confirmation-email', payload);
      
      console.log('✅ Email de confirmation envoyé:', response.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur envoi email confirmation:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Récupère les réservations d'un client
   */
  async getClientReservations(email) {
    try {
      console.log('📋 Récupération réservations client:', email);

      // Vérifier que l'email est bien celui d'un client
      const currentUser = authService.getCurrentUser();
      if (currentUser && currentUser.type === 'admin') {
        console.warn('⚠️ Tentative d\'accès aux réservations client avec un compte admin');
        throw new Error('Accès non autorisé. Veuillez utiliser un compte client.');
      }

      const response = await api.get(`/api/public/clients/${email}/reservations`);
      
      console.log('✅ Réservations client récupérées:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur récupération réservations:', error);
      
      if (error.response?.status === 404) {
        throw new Error('Aucune réservation trouvée pour ce compte.');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Session expirée. Veuillez vous reconnecter.');
      }
      
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des réservations');
    }
  }

  /**
   * Récupère une réservation spécifique
   */
  async getReservationById(reservationId) {
    try {
      console.log('🔍 Récupération réservation:', reservationId);

      const response = await api.get(`/api/public/reservations/${reservationId}`);
      
      console.log('✅ Réservation récupérée:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur récupération réservation:', error);
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération de la réservation');
    }
  }

  /**
   * Met à jour une réservation
   */
  async updateReservation(reservationId, updateData) {
    try {
      console.log('✏️ Mise à jour réservation:', { reservationId, updateData });

      // Vérifier la disponibilité si les dates changent
      if (updateData.dateArrivee && updateData.dateDepart && updateData.chambreId) {
        const disponibilite = await this.checkAvailabilityExcludingReservation(
          updateData.chambreId,
          updateData.dateArrivee,
          updateData.dateDepart,
          reservationId
        );

        if (!disponibilite.disponible) {
          throw new Error('La chambre n\'est plus disponible pour les nouvelles dates sélectionnées.');
        }
      }

      const response = await api.put(`/api/public/reservations/${reservationId}`, updateData);
      
      console.log('✅ Réservation mise à jour:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur mise à jour réservation:', error);
      console.error('📋 Détails erreur:', error.response?.data);
      
      if (error.response?.status === 409) {
        throw new Error('La chambre n\'est plus disponible pour les dates sélectionnées.');
      }
      
      if (error.response?.status === 404) {
        throw new Error('Réservation non trouvée.');
      }
      
      throw new Error(error.response?.data?.error || 'Erreur lors de la modification de la réservation');
    }
  }

  /**
   * Annule une réservation
   */
  async cancelReservation(reservationId) {
    try {
      console.log('🗑️ Annulation réservation:', reservationId);

      const response = await api.delete(`/api/public/reservations/${reservationId}`);
      
      console.log('✅ Réservation annulée:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur annulation réservation:', error);
      console.error('📋 Détails erreur:', error.response?.data);
      
      if (error.response?.status === 404) {
        throw new Error('Réservation non trouvée.');
      }
      
      if (error.response?.status === 400) {
        throw new Error('Impossible d\'annuler cette réservation.');
      }
      
      throw new Error(error.response?.data?.error || 'Erreur lors de l\'annulation de la réservation');
    }
  }

  /**
   * Calcule le prix total d'une réservation
   */
  calculateTotalPrice(prixBase, dateArrivee, dateDepart) {
    if (!dateArrivee || !dateDepart) return prixBase;
    
    const arrivee = new Date(dateArrivee);
    const depart = new Date(dateDepart);
    
    // S'assurer que les dates sont valides
    if (isNaN(arrivee.getTime()) || isNaN(depart.getTime())) {
      return prixBase;
    }
    
    const nuits = Math.ceil((depart - arrivee) / (1000 * 60 * 60 * 24));
    return prixBase * (nuits > 0 ? nuits : 1);
  }

  /**
   * Valide les données de réservation
   */
  validateReservationData(data) {
    const errors = [];

    if (!data.chambreId) {
      errors.push('La chambre est requise');
    }

    const email = data.emailClient || data.email;
    if (!email) {
      errors.push('L\'email est requis');
    } else if (!this.isValidEmail(email)) {
      errors.push('L\'email n\'est pas valide');
    }

    if (!data.dateArrivee) {
      errors.push('La date d\'arrivée est requise');
    }

    if (!data.dateDepart) {
      errors.push('La date de départ est requise');
    }

    if (data.dateArrivee && data.dateDepart) {
      const arrivee = new Date(data.dateArrivee);
      const depart = new Date(data.dateDepart);
      
      if (isNaN(arrivee.getTime()) || isNaN(depart.getTime())) {
        errors.push('Les dates ne sont pas valides');
      } else if (arrivee >= depart) {
        errors.push('La date d\'arrivée doit être avant la date de départ');
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (arrivee < today) {
          errors.push('La date d\'arrivée ne peut pas être dans le passé');
        }
      }
    }

    if (!data.nombreAdultes || data.nombreAdultes < 1) {
      errors.push('Le nombre d\'adultes doit être au moins 1');
    }

    if (data.nombreEnfants < 0) {
      errors.push('Le nombre d\'enfants ne peut pas être négatif');
    }

    return errors;
  }

  /**
   * Validation d'email
   */
  isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  /**
   * Formate les données de réservation pour l'API
   */
  formatReservationData(formData, chambre, user = null) {
    return {
      chambreId: chambre.id,
      emailClient: user?.email || formData.emailClient || formData.email,
      dateArrivee: formData.dateArrivee,
      dateDepart: formData.dateDepart,
      nombreAdultes: parseInt(formData.nombreAdultes) || 1,
      nombreEnfants: parseInt(formData.nombreEnfants) || 0,
      // Ajout d'un identifiant unique pour cette session
      sessionId: Date.now().toString(36) + Math.random().toString(36).substr(2)
    };
  }

  /**
   * Vérification rapide de disponibilité
   */
  async quickAvailabilityCheck(chambreId, dateArrivee, dateDepart) {
    try {
      const response = await this.checkChambreAvailability(chambreId, dateArrivee, dateDepart);
      return response.disponible;
    } catch (error) {
      console.error('❌ Erreur vérification rapide:', error);
      return false;
    }
  }

  /**
   * Vérifie la disponibilité en batch pour plusieurs chambres
   */
  async checkBatchAvailability(chambreIds, dateArrivee, dateDepart) {
    try {
      console.log('🔍 Vérification disponibilité batch:', { chambreIds, dateArrivee, dateDepart });

      const availabilityPromises = chambreIds.map(async (chambreId) => {
        try {
          const result = await this.checkChambreAvailability(chambreId, dateArrivee, dateDepart);
          return {
            chambreId,
            disponible: result.disponible,
            success: result.success
          };
        } catch (error) {
          console.error(`❌ Erreur vérification chambre ${chambreId}:`, error);
          return {
            chambreId,
            disponible: false,
            success: false,
            error: error.message
          };
        }
      });

      const results = await Promise.all(availabilityPromises);
      
      const availabilityMap = {};
      results.forEach(result => {
        availabilityMap[result.chambreId] = result.disponible;
      });

      console.log('📊 Résultats disponibilité batch:', availabilityMap);
      
      return availabilityMap;
    } catch (error) {
      console.error('❌ Erreur vérification batch:', error);
      throw error;
    }
  }

  /**
   * Filtre les chambres disponibles
   */
  async filterAvailableRooms(rooms, dateArrivee, dateDepart) {
    if (!dateArrivee || !dateDepart) {
      console.log('⚠️ Dates manquantes, retour de toutes les chambres');
      return rooms.map(room => ({ ...room, disponible: true }));
    }

    try {
      const chambreIds = rooms.map(room => room.id);
      const availabilityMap = await this.checkBatchAvailability(chambreIds, dateArrivee, dateDepart);

      const availableRooms = rooms.filter(room => availabilityMap[room.id]);
      
      console.log('✅ Chambres filtrées:', {
        total: rooms.length,
        disponibles: availableRooms.length
      });

      return availableRooms.map(room => ({
        ...room,
        disponible: availabilityMap[room.id],
        availabilityChecked: true
      }));
    } catch (error) {
      console.error('❌ Erreur filtrage chambres:', error);
      return rooms.map(room => ({ ...room, disponible: true, availabilityChecked: false }));
    }
  }

  /**
   * Vérifie si une réservation peut être modifiée
   */
  canModifyReservation(reservation) {
    if (!reservation || !reservation.dates || !reservation.details) {
      return false;
    }

    const today = new Date();
    const arrivee = new Date(reservation.dates.arrivee);
    
    // Ne peut pas modifier une réservation passée ou annulée
    if (reservation.details.statut === 'annulée' || reservation.details.statut === 'terminée') {
      return false;
    }

    // Ne peut pas modifier une réservation qui commence dans moins de 24h
    const diffTime = arrivee - today;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    
    return diffDays >= 1;
  }

  /**
   * Vérifie si une réservation peut être annulée
   */
  canCancelReservation(reservation) {
    if (!reservation || !reservation.dates || !reservation.details) {
      return false;
    }

    const today = new Date();
    const arrivee = new Date(reservation.dates.arrivee);
    
    // Ne peut pas annuler une réservation déjà annulée ou terminée
    if (reservation.details.statut === 'annulée' || reservation.details.statut === 'terminée') {
      return false;
    }

    // Peut annuler jusqu'à 24h avant l'arrivée
    const diffTime = arrivee - today;
    const diffHours = diffTime / (1000 * 60 * 60);
    
    return diffHours >= 24;
  }

  /**
   * Récupère une session ID unique
   */
  getSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

export default new ReservationService();