import { useState, useCallback } from 'react';
import reservationService from '../services/reservationService';

/**
 * Hook personnalisé pour la gestion des réservations
 * Centralise la logique métier des réservations
 */
export const useReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charge les réservations avec filtres
   */
  const loadReservations = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await reservationService.getAllReservations(filters);
      setReservations(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Charge une réservation spécifique
   */
  const loadReservation = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await reservationService.getReservationById(id);
      setSelectedReservation(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crée une nouvelle réservation
   */
  const createReservation = useCallback(async (reservationData) => {
    setLoading(true);
    setError(null);
    
    try {
      const newReservation = await reservationService.createReservation(reservationData);
      setReservations(prev => [...prev, newReservation]);
      return newReservation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Met à jour une réservation existante
   */
  const updateReservation = useCallback(async (id, reservationData) => {
    setLoading(true);
    setError(null);
    
    try {
      const updatedReservation = await reservationService.updateReservation(id, reservationData);
      setReservations(prev => prev.map(reservation => 
        reservation.id === id ? updatedReservation : reservation
      ));
      
      if (selectedReservation?.id === id) {
        setSelectedReservation(updatedReservation);
      }
      
      return updatedReservation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedReservation]);

  /**
   * Annule une réservation
   */
  const cancelReservation = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const cancelledReservation = await reservationService.cancelReservation(id);
      setReservations(prev => prev.map(reservation => 
        reservation.id === id ? cancelledReservation : reservation
      ));
      
      if (selectedReservation?.id === id) {
        setSelectedReservation(cancelledReservation);
      }
      
      return cancelledReservation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedReservation]);

  /**
   * Confirme une réservation
   */
  const confirmReservation = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const confirmedReservation = await reservationService.confirmReservation(id);
      setReservations(prev => prev.map(reservation => 
        reservation.id === id ? confirmedReservation : reservation
      ));
      
      if (selectedReservation?.id === id) {
        setSelectedReservation(confirmedReservation);
      }
      
      return confirmedReservation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedReservation]);

  /**
   * Vérifie la disponibilité d'une chambre
   */
  const checkAvailability = useCallback(async (chambreId, dateArrivee, dateDepart) => {
    setLoading(true);
    setError(null);
    
    try {
      const disponible = await reservationService.checkAvailability(
        chambreId, 
        dateArrivee, 
        dateDepart
      );
      return disponible;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Récupère les statistiques des réservations
   */
  const getReservationStats = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const stats = await reservationService.getReservationStats(filters);
      return stats;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    // États
    reservations,
    selectedReservation,
    loading,
    error,
    
    // Actions
    loadReservations,
    loadReservation,
    createReservation,
    updateReservation,
    cancelReservation,
    confirmReservation,
    checkAvailability,
    getReservationStats,
    setSelectedReservation,
    
    // Méthodes utilitaires
    clearError: useCallback(() => setError(null), [])
  };
};

/**
 * Hook pour les réservations d'un hôtel spécifique
 * @param {number} hotelId - ID de l'hôtel
 */
export const useHotelReservations = (hotelId) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadReservations = useCallback(async (periode = 'month') => {
    if (!hotelId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await reservationService.getHotelReservations(hotelId, periode);
      setReservations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hotelId]);

  return {
    reservations,
    loading,
    error,
    refreshReservations: loadReservations
  };
};

/**
 * Hook pour les réservations d'un client
 * @param {number} clientId - ID du client
 */
export const useClientReservations = (clientId) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadReservations = useCallback(async () => {
    if (!clientId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await reservationService.getClientReservations(clientId);
      setReservations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  return {
    reservations,
    loading,
    error,
    refreshReservations: loadReservations
  };
};