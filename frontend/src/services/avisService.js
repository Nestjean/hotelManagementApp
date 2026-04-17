// src/services/avisService.js
import api from './api';

class AvisService {
  /**
   * Récupère tous les avis d'un hôtel (public)
   */
  async getAvisByHotel(hotelId) {
    try {
      console.log('📝 Récupération des avis pour l\'hôtel:', hotelId);
      
      const response = await api.get(`/api/public/hotels/${hotelId}/avis`);
      
      if (response.data?.success) {
        console.log('✅ Avis récupérés:', response.data.data?.length || 0);
        return response.data.data || [];
      }
      
      console.log('⚠️ Réponse sans flag success:', response.data);
      return response.data || [];
    } catch (error) {
      console.error('❌ Erreur récupération avis:', error);
      
      // Vérifier si c'est une erreur 404 (hôtel non trouvé)
      if (error.code === 404) {
        console.log('🏨 Hôtel non trouvé, utilisation des avis statiques');
        return this.getStaticAvis();
      }
      
      // Vérifier si c'est une erreur réseau
      if (error.code === 'NETWORK' || !error.response) {
        console.log('🌐 Erreur réseau, utilisation des avis statiques');
        return this.getStaticAvis();
      }
      
      // Pour les autres erreurs, retourner un tableau vide
      console.log('🔄 Retour tableau vide suite à erreur');
      return [];
    }
  }

  /**
   * Ajoute un nouvel avis (nécessite authentification)
   */
  async addAvis(hotelId, avisData) {
    try {
      console.log('📝 Ajout d\'un nouvel avis pour l\'hôtel:', hotelId, avisData);
      
      const response = await api.post(`/api/public/hotels/${hotelId}/avis`, avisData);
      
      if (response.data?.success) {
        console.log('✅ Avis ajouté avec succès');
        return response.data.data;
      }
      
      throw new Error(response.data?.error || 'Erreur lors de l\'ajout de l\'avis');
    } catch (error) {
      console.error('❌ Erreur ajout avis:', error);
      
      // Amélioration du message d'erreur
      if (error.code === 401) {
        throw new Error('Vous devez être connecté pour ajouter un avis');
      } else if (error.code === 403) {
        throw new Error('Accès refusé. Réservé aux clients.');
      } else if (error.code === 404) {
        throw new Error('Hôtel non trouvé');
      } else if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      } else {
        throw new Error(error.message || 'Erreur lors de la création de l\'avis');
      }
    }
  }

  /**
   * Données statiques de fallback pour le développement
   */
  getStaticAvis() {
    console.log('🔄 Utilisation des avis statiques');
    return [
      {
        id: 1,
        note: 5,
        commentaire: "Excellent séjour ! Le personnel est très accueillant et les chambres sont spacieuses et propres.",
        dateAvis: "2024-01-15T10:30:00",
        statutModeration: "approuve",
        client: {
          id: 1,
          nom: "Dupont",
          prenom: "Marie",
          email: "marie.dupont@example.com"
        },
        hotel: {
          id: 9,
          nom: "Amazone Hotel Tuléar"
        }
      },
      {
        id: 2,
        note: 4,
        commentaire: "Très bon hôtel, bien situé. Le petit-déjeuner était délicieux.",
        dateAvis: "2024-01-10T14:20:00",
        statutModeration: "approuve",
        client: {
          id: 2,
          nom: "Martin",
          prenom: "Pierre",
          email: "pierre.martin@example.com"
        },
        hotel: {
          id: 9,
          nom: "Amazone Hotel Tuléar"
        }
      },
      {
        id: 3,
        note: 5,
        commentaire: "Service exceptionnel, chambre confortable. Je recommande vivement !",
        dateAvis: "2024-01-05T09:15:00",
        statutModeration: "approuve",
        client: {
          id: 3,
          nom: "Bernard",
          prenom: "Sophie",
          email: "sophie.bernard@example.com"
        },
        hotel: {
          id: 9,
          nom: "Amazone Hotel Tuléar"
        }
      }
    ];
  }

  /**
   * Formate la date pour l'affichage
   */
  formatDate(dateString) {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch (error) {
      console.error('❌ Erreur formatage date:', error);
      return dateString;
    }
  }

  /**
   * Génère les étoiles pour l'affichage
   */
  renderStars(note) {
    const numericNote = parseInt(note) || 0;
    return Array(5).fill(0).map((_, i) => i < numericNote ? '★' : '☆').join('');
  }
}

export default new AvisService();