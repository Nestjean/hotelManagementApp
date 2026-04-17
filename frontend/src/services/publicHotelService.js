// src/services/publicHotelService.js
import api from './api';

/**
 * Service pour les requêtes publiques sur les hôtels (sans authentification)
 */
class PublicHotelService {
  /**
   * Récupère tous les hôtels (public, sans token)
   */
  async getAllHotels(params = {}) {
    try {
      console.log('🏨 Récupération publique des hôtels...');
      
      const config = {
        params,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: 8000 // Timeout réduit pour éviter les blocages
      };
      
      const res = await api.get('/api/public/hotels', config);
      
      if (res.data?.success) {
        console.log('✅ Hôtels récupérés:', res.data.data?.length || 0);
        return res.data.data || [];
      }
      
      console.log('⚠️ Réponse sans flag success:', res.data);
      return res.data || [];
    } catch (error) {
      console.error('❌ Erreur récupération hôtels publics:', error);
      
      // En cas d'erreur, retourner des données statiques pour le développement
      console.log('🔄 Retour de données statiques pour le développement');
      return this.getStaticHotelData();
    }
  }

  /**
   * Récupère un hôtel par ID (public, sans token)
   */
  async getHotelById(id) {
    try {
      console.log('🏨 Récupération publique de l\'hôtel:', id);
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: 8000 // Timeout réduit
      };
      
      const res = await api.get(`/api/public/hotels/${id}`, config);
      
      if (res.data?.success) {
        console.log('✅ Hôtel récupéré:', res.data.data?.nom);
        return res.data.data || null;
      }
      
      console.log('⚠️ Réponse sans flag success:', res.data);
      return res.data || null;
    } catch (error) {
      console.error('❌ Erreur récupération hôtel public:', error);
      
      // Si c'est une erreur 404, la route n'existe pas encore
      if (error.response?.status === 404) {
        console.log('🔍 Route /api/public/hotels/{id} non disponible, utilisation données statiques');
        const staticHotels = this.getStaticHotelData();
        return staticHotels.find(hotel => hotel.id === parseInt(id)) || staticHotels[0] || null;
      }
      
      // Pour les timeouts et autres erreurs
      console.log('🔄 Retour de données statiques pour le développement');
      const staticHotels = this.getStaticHotelData();
      return staticHotels.find(hotel => hotel.id === parseInt(id)) || staticHotels[0] || null;
    }
  }

  /**
   * Récupère les statistiques d'un hôtel (public)
   */
  async getStats(id) {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        timeout: 8000
      };
      
      const res = await api.get(`/api/public/hotels/${id}/stats`, config);
      if (res.data?.success) return res.data.data;
      return {};
    } catch (error) {
      console.error('❌ Erreur récupération stats:', error);
      return {};
    }
  }

  /**
   * Données statiques de fallback pour le développement
   */
  getStaticHotelData() {
    console.log('🔄 Utilisation des données statiques d\'hôtel');
    return [
      {
        id: 9, // CORRECTION : ID principal 9
        nom: "Amazone Hotel Tuléar",
        description: "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable.",
        ville: "Tuléar",
        adresse: "Boulevard Lyautey, 601 Toliara, Madagascar",
        telephone: "+261 34 12 345 67",
        email: "contact@amazonehotel.example",
        prix_min: 89000,
        note: 4,
        avis_count: 156,
        photos: [
          { url: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80" },
          { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80" }
        ],
        equipements: ["WiFi gratuit", "Climatisation", "Room service", "Petit-déjeuner", "Parking sécurisé", "Piscine"]
      }
    ];
  }

  /**
   * Trouve le premier hôtel disponible (utilisé comme fallback)
   */
  async getFirstAvailableHotel() {
    try {
      const hotels = await this.getAllHotels();
      if (hotels && hotels.length > 0) {
        return hotels[0];
      }
      return this.getStaticHotelData()[0];
    } catch (error) {
      console.error('❌ Erreur récupération premier hôtel:', error);
      return this.getStaticHotelData()[0];
    }
  }

  /**
   * NOUVELLE MÉTHODE : Récupère les hôtels avec gestion robuste des erreurs
   */
  async getHotelsWithFallback() {
    try {
      const hotels = await this.getAllHotels();
      if (hotels && hotels.length > 0) {
        return hotels;
      }
      throw new Error('Aucun hôtel trouvé');
    } catch (error) {
      console.log('🔄 Utilisation des données statiques suite à une erreur');
      return this.getStaticHotelData();
    }
  }
}

export default new PublicHotelService();