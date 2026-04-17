import { useState, useEffect, useCallback } from 'react';
import hotelService from '../services/hotelService';

/**
 * Hook personnalisé pour la gestion des hôtels
 * Centralise la logique métier des hôtels
 */
export const useHotels = () => {
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charge la liste des hôtels
   */
  const loadHotels = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await hotelService.getAllHotels();
      setHotels(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Charge un hôtel spécifique
   */
  const loadHotel = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await hotelService.getHotelById(id);
      setSelectedHotel(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Crée un nouvel hôtel
   */
  const createHotel = useCallback(async (hotelData) => {
    setLoading(true);
    setError(null);
    
    try {
      const newHotel = await hotelService.createHotel(hotelData);
      setHotels(prev => [...prev, newHotel]);
      return newHotel;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Met à jour un hôtel existant
   */
  const updateHotel = useCallback(async (id, hotelData) => {
    setLoading(true);
    setError(null);
    
    try {
      const updatedHotel = await hotelService.updateHotel(id, hotelData);
      setHotels(prev => prev.map(hotel => 
        hotel.id === id ? updatedHotel : hotel
      ));
      
      if (selectedHotel?.id === id) {
        setSelectedHotel(updatedHotel);
      }
      
      return updatedHotel;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedHotel]);

  /**
   * Supprime un hôtel
   */
  const deleteHotel = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    
    try {
      await hotelService.deleteHotel(id);
      setHotels(prev => prev.filter(hotel => hotel.id !== id));
      
      if (selectedHotel?.id === id) {
        setSelectedHotel(null);
      }
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [selectedHotel]);

  /**
   * Recherche des hôtels
   */
  const searchHotels = useCallback(async (query) => {
    setLoading(true);
    setError(null);
    
    try {
      // Implémentation de la recherche
      const filtered = hotels.filter(hotel =>
        hotel.nom.toLowerCase().includes(query.toLowerCase()) ||
        hotel.ville.toLowerCase().includes(query.toLowerCase())
      );
      return filtered;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [hotels]);

  // Charge les hôtels au montage
  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  return {
    // États
    hotels,
    selectedHotel,
    loading,
    error,
    
    // Actions
    loadHotels,
    loadHotel,
    createHotel,
    updateHotel,
    deleteHotel,
    searchHotels,
    setSelectedHotel,
    
    // Méthodes utilitaires
    clearError: useCallback(() => setError(null), [])
  };
};

/**
 * Hook pour la gestion des chambres d'un hôtel
 * @param {number} hotelId - ID de l'hôtel
 */
export const useHotelRooms = (hotelId) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadRooms = useCallback(async () => {
    if (!hotelId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await hotelService.getHotelRooms(hotelId);
      setRooms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hotelId]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  return {
    rooms,
    loading,
    error,
    refreshRooms: loadRooms
  };
};

/**
 * Hook pour les statistiques d'un hôtel
 * @param {number} hotelId - ID de l'hôtel
 */
export const useHotelStats = (hotelId) => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    if (!hotelId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await hotelService.getHotelStats(hotelId);
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [hotelId]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    refreshStats: loadStats
  };
};