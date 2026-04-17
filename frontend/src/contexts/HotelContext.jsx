import React, { createContext, useContext, useState, useEffect } from 'react';
import { useApi } from '../hooks/useApi';

/**
 * Contexte pour la gestion des données hôtelières
 * Fournit l'accès aux hôtels et leurs données associées dans toute l'application
 */
const HotelContext = createContext();

/**
 * Provider du contexte hôtelier
 * Gère le chargement et la mise à jour des données hôtelières
 */
export const HotelProvider = ({ children }) => {
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { get } = useApi();

  /**
   * Charge la liste des hôtels au montage du provider
   */
  useEffect(() => {
    loadHotels();
  }, []);

  /**
   * Récupère les hôtels depuis l'API
   */
  const loadHotels = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Utilisation de données mockées temporairement en attendant que l'API soit disponible
      // const data = await get('/hotels');
      
      // Données mockées pour le développement
      const mockHotels = [
        {
          id: 1,
          name: 'Hôtel Paris Central',
          address: '123 Avenue des Champs-Élysées, Paris',
          rating: 4.5,
          rooms: 120,
          available: true,
          image: '/images/hotel1.jpg'
        },
        {
          id: 2,
          name: 'Hôtel Lyon Plaza',
          address: '45 Rue de la République, Lyon',
          rating: 4.2,
          rooms: 80,
          available: true,
          image: '/images/hotel2.jpg'
        },
        {
          id: 3,
          name: 'Hôtel Marseille View',
          address: '78 Corniche Kennedy, Marseille',
          rating: 4.0,
          rooms: 95,
          available: false,
          image: '/images/hotel3.jpg'
        }
      ];
      
      setHotels(mockHotels);
      
      // Sélectionne le premier hôtel par défaut si disponible
      if (mockHotels.length > 0 && !selectedHotel) {
        setSelectedHotel(mockHotels[0]);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des hôtels:', error);
      setError(error.message || 'Erreur lors du chargement des hôtels');
      
      // En cas d'erreur, utiliser des données par défaut
      const defaultHotels = [
        {
          id: 1,
          name: 'Hôtel Défaut',
          address: 'Adresse par défaut',
          rating: 4.0,
          rooms: 50,
          available: true,
          image: null
        }
      ];
      setHotels(defaultHotels);
      if (defaultHotels.length > 0 && !selectedHotel) {
        setSelectedHotel(defaultHotels[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Met à jour un hôtel dans la liste
   */
  const updateHotel = (updatedHotel) => {
    setHotels(prev => prev.map(hotel => 
      hotel.id === updatedHotel.id ? updatedHotel : hotel
    ));
    
    if (selectedHotel?.id === updatedHotel.id) {
      setSelectedHotel(updatedHotel);
    }
  };

  /**
   * Ajoute un nouvel hôtel à la liste
   */
  const addHotel = (newHotel) => {
    const hotelWithId = {
      ...newHotel,
      id: Math.max(...hotels.map(h => h.id), 0) + 1 // Génère un nouvel ID
    };
    setHotels(prev => [...prev, hotelWithId]);
    
    // Si aucun hôtel n'est sélectionné, sélectionne le nouveau
    if (!selectedHotel) {
      setSelectedHotel(hotelWithId);
    }
  };

  /**
   * Supprime un hôtel de la liste
   */
  const removeHotel = (hotelId) => {
    setHotels(prev => prev.filter(hotel => hotel.id !== hotelId));
    
    if (selectedHotel?.id === hotelId) {
      // Sélectionne un autre hôtel ou null si aucun reste
      const remainingHotels = hotels.filter(hotel => hotel.id !== hotelId);
      setSelectedHotel(remainingHotels.length > 0 ? remainingHotels[0] : null);
    }
  };

  /**
   * Recherche un hôtel par son ID
   */
  const getHotelById = (hotelId) => {
    return hotels.find(hotel => hotel.id === hotelId);
  };

  /**
   * Filtre les hôtels selon certains critères
   */
  const filterHotels = (criteria) => {
    return hotels.filter(hotel => {
      if (criteria.available !== undefined && hotel.available !== criteria.available) {
        return false;
      }
      if (criteria.minRating && hotel.rating < criteria.minRating) {
        return false;
      }
      if (criteria.searchTerm) {
        const term = criteria.searchTerm.toLowerCase();
        return (
          hotel.name.toLowerCase().includes(term) ||
          hotel.address.toLowerCase().includes(term)
        );
      }
      return true;
    });
  };

  const value = {
    // États
    hotels,
    selectedHotel,
    loading,
    error,
    
    // Setters
    setSelectedHotel,
    
    // Actions
    refreshHotels: loadHotels,
    updateHotel,
    addHotel,
    removeHotel,
    getHotelById,
    filterHotels,
    
    // Utilitaires
    hasHotels: hotels.length > 0,
    hotelsCount: hotels.length
  };

  return (
    <HotelContext.Provider value={value}>
      {children}
    </HotelContext.Provider>
  );
};

/**
 * Hook personnalisé pour utiliser le contexte hôtelier
 * @returns {Object} Contexte hôtelier
 */
export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};

export default HotelContext;