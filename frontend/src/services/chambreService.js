// src/services/chambreService.js
import api from './api';

class ChambreService {
  /**
   * CORRECTION CRITIQUE : Méthode pour éviter les boucles infinies dans le nettoyage d'URL
   */
  isValidImageUrl(url) {
    if (!url || url === 'undefined' || url === 'null') {
      return false;
    }
    
    // Vérifier les patterns problématiques qui causent des boucles
    const problematicPatterns = [
      '/uploads/photos/uploads/photos/uploads/photos/',
      'undefined',
      'null',
      this.getDefaultImage() // Éviter de nettoyer l'image par défaut
    ];
    
    // Si l'URL contient un pattern problématique, la rejeter
    if (problematicPatterns.some(pattern => url.includes(pattern))) {
      console.log('🚨 URL problématique détectée, utilisation image par défaut:', url);
      return false;
    }
    
    return true;
  }

  // Fonction pour nettoyer les URLs d'images - CORRIGÉE
  cleanImageUrl(url) {
    console.log('🔍 cleanImageUrl - URL reçue:', url);
    
    // CORRECTION : Validation CRITIQUE pour éviter les boucles
    if (!this.isValidImageUrl(url)) {
      console.log('❌ URL invalide, retour image par défaut');
      return this.getDefaultImage();
    }
    
    // Si l'URL ne nécessite pas de nettoyage, la retourner telle quelle
    if (!this.needsCleaning(url)) {
      console.log('✅ URL valide, pas de nettoyage nécessaire:', url);
      return url;
    }
    
    // Si l'URL est déjà complète (http:// ou https://)
    if (url.startsWith('http://') || url.startsWith('https://')) {
      // CORRECTION : Nettoyer les URLs avec doublons UNE SEULE FOIS
      if (url.includes('/uploads/photos/uploads/photos/')) {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const filename = url.split('/uploads/photos/uploads/photos/').pop();
        const cleanUrl = `${baseUrl}/uploads/photos/${filename}`;
        console.log('🔗 URL corrigée (doublons supprimés):', cleanUrl);
        
        // VÉRIFICATION CRITIQUE : Éviter la boucle infinie
        if (cleanUrl.includes('/uploads/photos/uploads/photos/')) {
          console.error('🚨 BOUCLE INFINIE DÉTECTÉE, retour image par défaut');
          return this.getDefaultImage();
        }
        
        return cleanUrl;
      }
      
      console.log('✅ URL complète valide:', url);
      return url;
    }
    
    // Récupérer la base URL depuis les variables d'environnement
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    
    // CORRECTION : Construire l'URL correcte SANS créer de doublons
    if (url.includes('uploads/photos/')) {
      // Extraire le nom du fichier du chemin (gérer les doublons)
      let filename = url;
      
      // CORRECTION : Nettoyer tous les doublons en une seule passe
      while (filename.includes('uploads/photos/uploads/photos/')) {
        filename = filename.split('uploads/photos/uploads/photos/').pop();
      }
      
      if (filename.includes('uploads/photos/')) {
        filename = filename.split('uploads/photos/').pop();
      }
      
      const fullUrl = `${baseUrl}/uploads/photos/${filename}`;
      console.log('🔗 URL reconstruite pour fichier uploadé:', fullUrl);
      
      // VÉRIFICATION ANTI-BOUCLE
      if (fullUrl.includes('/uploads/photos/uploads/photos/')) {
        console.error('🚨 BOUCLE DANS LA RECONSTRUCTION, retour image par défaut');
        return this.getDefaultImage();
      }
      
      return fullUrl;
    }
    
    // Si c'est un chemin relatif simple, supposer que c'est un nom de fichier
    if (!url.startsWith('/') && !url.startsWith('http')) {
      const fullUrl = `${baseUrl}/uploads/photos/${url}`;
      console.log('🔗 URL reconstruite depuis nom fichier:', fullUrl);
      return fullUrl;
    }
    
    console.log('⚠️ Format URL non reconnu, retour direct:', url);
    return url;
  }

  // CORRECTION : Ajouter une méthode pour vérifier si une URL a besoin d'être nettoyée
  needsCleaning(url) {
    if (!url) return false;
    
    // URLs qui ont besoin de nettoyage
    const needsCleaningPatterns = [
      '/uploads/photos/uploads/photos/',
      'undefined',
      'null',
      'http://localhost:8000/uploads/photos/uploads/photos/'
    ];
    
    return needsCleaningPatterns.some(pattern => url.includes(pattern));
  }

  // Image par défaut en cas d'erreur
  getDefaultImage() {
    return 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80';
  }

  // ==================== MÉTHODES PUBLIQUES ====================
  async getPublicRooms(hotelId) {
    try {
      console.log('🏨 getPublicRooms - Début, hotelId:', hotelId);
      
      const cleanHotelId = parseInt(hotelId);
      if (isNaN(cleanHotelId)) {
        console.log('⚠️ ID hôtel invalide, utilisation des données statiques');
        return this.getStaticRooms(1);
      }
      
      // CORRECTION : Timeout réduit pour éviter les blocages
      const response = await api.get(`/api/public/hotels/${cleanHotelId}/chambres`, {
        timeout: 10000 // 10 secondes max
      });
      
      const rooms = response.data?.data ?? [];
      
      console.log('📊 Chambres publiques récupérées:', rooms.length, 'chambres');

      // CORRECTION : Transformation SIMPLIFIÉE - GARDER LES IMAGES RÉELLES
      const transformedRooms = rooms.map(room => {
        try {
          const imagePrincipale = room.image_principale;
          
          // CORRECTION : Utiliser l'image réelle du backend si elle existe
          let cleanImage = imagePrincipale;
          
          // Nettoyer seulement si nécessaire (URLs avec problèmes)
          if (imagePrincipale && this.needsCleaning(imagePrincipale)) {
            cleanImage = this.cleanImageUrl(imagePrincipale);
          }
          
          // Fallback seulement si l'image est invalide
          if (!cleanImage || cleanImage === 'undefined' || cleanImage === 'null') {
            cleanImage = this.getDefaultImage();
          }
          
          console.log('🖼️ Image chambre:', {
            id: room.id,
            original: imagePrincipale,
            cleaned: cleanImage
          });
          
          return {
            id: room.id_chambre || room.id,
            type_chambre: room.type_chambre || room.typeChambre,
            prix_base: room.prix_base || room.prixBase,
            capacite: room.capacite,
            description: room.description,
            // CORRECTION : Utiliser l'image nettoyée ou l'originale
            image_principale: cleanImage,
            equipements: room.equipements || [],
            photos: (room.photos || []).map(photo => ({
              ...photo,
              urlPhoto: this.cleanImageUrl(photo.urlPhoto) || this.getDefaultImage(),
              fullUrl: this.cleanImageUrl(photo.urlPhoto) || this.getDefaultImage()
            }))
          };
        } catch (error) {
          console.error('❌ Erreur transformation chambre:', error);
          // Retourner une chambre de secours
          return this.createFallbackRoom(room);
        }
      });
      
      console.log('✅ Chambres publiques transformées:', transformedRooms.length);
      return transformedRooms;
    } catch (error) {
      console.error('❌ Erreur getPublicRooms:', error);
      
      // CORRECTION : Meilleure gestion des timeouts
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        console.log('⏱️ Timeout API, utilisation données statiques');
      } else if (error.response?.status === 404) {
        console.log('🔍 Route non trouvée, utilisation données statiques');
      }
      
      return this.getStaticRooms(hotelId);
    }
  }

  // CORRECTION : Méthode de secours pour créer une chambre de fallback
  createFallbackRoom(originalRoom) {
    return {
      id: originalRoom?.id_chambre || originalRoom?.id || Date.now(),
      type_chambre: originalRoom?.type_chambre || 'standard',
      prix_base: originalRoom?.prix_base || 45000,
      capacite: originalRoom?.capacite || 2,
      description: originalRoom?.description || 'Chambre confortable',
      image_principale: this.getDefaultImage(),
      equipements: originalRoom?.equipements || ['WiFi gratuit', 'Climatisation'],
      photos: []
    };
  }

  /**
   * Transforme les données des chambres (méthode utilitaire)
   */
  transformRoomsData(rooms) {
    return rooms.map(room => {
      const imagePrincipale = room.image_principale;
      
      // CORRECTION : Utiliser la nouvelle logique de nettoyage conditionnel
      let cleanImage = imagePrincipale;
      if (imagePrincipale && this.needsCleaning(imagePrincipale)) {
        cleanImage = this.cleanImageUrl(imagePrincipale);
      }
      if (!cleanImage || cleanImage === 'undefined' || cleanImage === 'null') {
        cleanImage = this.getDefaultImage();
      }
      
      return {
        id: room.id_chambre || room.id,
        type_chambre: room.type_chambre || room.typeChambre,
        prix_base: room.prix_base || room.prixBase,
        capacite: room.capacite,
        description: room.description,
        image_principale: cleanImage,
        equipements: room.equipements || [],
        photos: room.photos ? room.photos.map(photo => ({
          ...photo,
          urlPhoto: this.cleanImageUrl(photo.urlPhoto),
          fullUrl: this.cleanImageUrl(photo.urlPhoto)
        })) : []
      };
    });
  }

  /**
   * Récupère une chambre spécifique via l'API publique avec TOUTES les photos
   */
  async getPublicRoomById(hotelId, roomId) {
    try {
      console.log('🔍 getPublicRoomById - Début, hotelId:', hotelId, 'roomId:', roomId);
      
      // Nettoyer les IDs
      const cleanHotelId = parseInt(hotelId);
      const cleanRoomId = parseInt(roomId);
      
      if (isNaN(cleanHotelId) || isNaN(cleanRoomId)) {
        console.log('⚠️ IDs invalides, utilisation des données statiques');
        const staticRooms = this.getStaticRooms(cleanHotelId || 1);
        return staticRooms.find(room => room.id === cleanRoomId) || null;
      }
      
      // Utiliser l'API publique avec timeout
      const response = await api.get(`/api/public/hotels/${cleanHotelId}/chambres/${cleanRoomId}`, {
        timeout: 10000
      });
      const room = response.data?.data ?? null;
      
      console.log('📊 Chambre publique récupérée:', room);

      if (room) {
        // CORRECTION : Nettoyer conditionnellement les URLs des images
        let cleanImagePrincipale = room.image_principale;
        if (room.image_principale && this.needsCleaning(room.image_principale)) {
          cleanImagePrincipale = this.cleanImageUrl(room.image_principale);
        }
        if (!cleanImagePrincipale || cleanImagePrincipale === 'undefined' || cleanImagePrincipale === 'null') {
          cleanImagePrincipale = this.getDefaultImage();
        }
        room.image_principale = cleanImagePrincipale;
        
        // CORRECTION CRITIQUE : S'assurer que toutes les photos sont nettoyées
        if (room.images && Array.isArray(room.images)) {
          room.images = room.images.map(image => ({
            ...image,
            url: this.cleanImageUrl(image.url),
            fullUrl: this.cleanImageUrl(image.url),
            displayUrl: this.cleanImageUrl(image.url)
          }));
        }
        
        // CORRECTION : Nettoyer aussi les photos si elles existent dans un autre champ
        if (room.photos && Array.isArray(room.photos)) {
          room.photos = room.photos.map(photo => ({
            ...photo,
            urlPhoto: this.cleanImageUrl(photo.urlPhoto),
            fullUrl: this.cleanImageUrl(photo.urlPhoto),
            displayUrl: this.cleanImageUrl(photo.urlPhoto)
          }));
        }
        
        console.log('✅ Chambre avec images nettoyées:', {
          image_principale: room.image_principale,
          images: room.images,
          photos: room.photos
        });
      }
      
      return room;
    } catch (error) {
      console.error('❌ Erreur getPublicRoomById:', error);
      
      // CORRECTION : Meilleure gestion des erreurs
      if (error.code === 'ECONNABORTED') {
        console.log('⏱️ Timeout API, utilisation données statiques');
      }
      
      // Si l'API publique n'existe pas, essayer avec les données statiques
      if (error.response?.status === 404) {
        console.log('🔄 Route publique non disponible, utilisation des données statiques');
        const staticRooms = this.getStaticRooms(hotelId);
        return staticRooms.find(room => room.id === parseInt(roomId)) || null;
      }
      
      console.log('🔄 Erreur API, utilisation des données statiques');
      const staticRooms = this.getStaticRooms(hotelId);
      return staticRooms.find(room => room.id === parseInt(roomId)) || null;
    }
  }

  /**
   * NOUVELLE MÉTHODE : Récupère toutes les photos d'une chambre spécifique
   */
  async getPublicRoomPhotos(hotelId, roomId) {
    try {
      console.log('📸 getPublicRoomPhotos - Début, hotelId:', hotelId, 'roomId:', roomId);
      
      const cleanHotelId = parseInt(hotelId);
      const cleanRoomId = parseInt(roomId);
      
      if (isNaN(cleanHotelId) || isNaN(cleanRoomId)) {
        console.log('⚠️ IDs invalides, retour tableau vide');
        return [];
      }
      
      // CORRECTION : Utiliser l'endpoint public qui retourne toutes les photos
      const response = await api.get(`/api/public/hotels/${cleanHotelId}/chambres/${cleanRoomId}`, {
        timeout: 10000
      });
      const room = response.data?.data ?? null;
      
      let photos = [];
      
      if (room) {
        // Priorité 1: Utiliser le champ 'images' s'il existe
        if (room.images && Array.isArray(room.images)) {
          photos = room.images.map(image => ({
            id: image.id || `img-${Math.random()}`,
            urlPhoto: image.url,
            fullUrl: image.url,
            displayUrl: image.url,
            legende: image.legende || 'Photo de la chambre',
            estPrincipale: image.est_principale || false
          }));
        }
        // Priorité 2: Utiliser le champ 'photos' s'il existe
        else if (room.photos && Array.isArray(room.photos)) {
          photos = room.photos.map(photo => ({
            ...photo,
            fullUrl: photo.urlPhoto,
            displayUrl: photo.urlPhoto
          }));
        }
        
        // Nettoyer toutes les URLs
        photos = photos.map(photo => ({
          ...photo,
          urlPhoto: this.cleanImageUrl(photo.urlPhoto),
          fullUrl: this.cleanImageUrl(photo.fullUrl),
          displayUrl: this.cleanImageUrl(photo.displayUrl)
        }));
      }
      
      console.log('✅ Photos publiques récupérées:', photos.length);
      return photos;
    } catch (error) {
      console.error('❌ Erreur getPublicRoomPhotos:', error);
      
      if (error.code === 'ECONNABORTED') {
        console.log('⏱️ Timeout API, retour tableau vide');
      }
      
      return [];
    }
  }

  /**
   * Récupère les chambres disponibles via l'API publique - CORRIGÉE
   */
  async getAvailablePublicRooms(hotelId, dateArrivee, dateDepart) {
    try {
      console.log('📅 getAvailablePublicRooms - Début, hotelId:', hotelId, 'dateArrivee:', dateArrivee, 'dateDepart:', dateDepart);
      
      const cleanHotelId = parseInt(hotelId);
      if (isNaN(cleanHotelId)) {
        console.log('⚠️ ID hôtel invalide, utilisation des données statiques');
        return this.getStaticRooms(1);
      }
      
      // CORRECTION : Utiliser la nouvelle route /disponibles avec les paramètres de dates
      const response = await api.get(`/api/public/hotels/${cleanHotelId}/chambres/disponibles`, {
        params: { 
          dateArrivee: dateArrivee,
          dateDepart: dateDepart 
        },
        timeout: 10000
      });
      
      const rooms = response.data?.data ?? [];
      console.log('📊 Chambres disponibles récupérées:', rooms.length);

      // Nettoyer les URLs avec la nouvelle logique conditionnelle
      const cleanedRooms = rooms.map(room => {
        let imagePrincipale = room.image_principale;
        if (room.image_principale && this.needsCleaning(room.image_principale)) {
          imagePrincipale = this.cleanImageUrl(room.image_principale);
        }
        if (!imagePrincipale || imagePrincipale === 'undefined' || imagePrincipale === 'null') {
          imagePrincipale = this.getDefaultImage();
        }
        
        return {
          ...room,
          image_principale: imagePrincipale
        };
      });
      
      return cleanedRooms;
    } catch (error) {
      console.error('❌ Erreur getAvailablePublicRooms:', error);
      
      // CORRECTION : Meilleure gestion des timeouts
      if (error.code === 'ECONNABORTED') {
        console.log('⏱️ Timeout API, utilisation données statiques');
      }
      
      // Si l'API publique n'existe pas, retourner toutes les chambres statiques
      if (error.response?.status === 404) {
        console.log('🔄 Route /disponibles non disponible, utilisation de toutes les chambres');
        return this.getPublicRooms(hotelId);
      }
      
      // Si erreur 500 (route existe mais erreur serveur), utiliser les chambres normales
      if (error.response?.status === 500) {
        console.log('🔄 Erreur serveur sur /disponibles, utilisation de toutes les chambres');
        return this.getPublicRooms(hotelId);
      }
      
      console.log('🔄 Erreur API, utilisation des données statiques');
      return this.getStaticRooms(hotelId);
    }
  }

  /**
   * Données statiques de fallback pour le développement
   */
  getStaticRooms(hotelId) {
    console.log('🔄 Utilisation des chambres statiques pour hotelId:', hotelId);
    return [
      {
        id: 1,
        type_chambre: 'standard',
        prix_base: 45000,
        capacite: 2,
        description: "Chambre confortable avec lit double et salle de bain privée. Parfaite pour les courts séjours.",
        image_principale: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80",
        equipements: ["WiFi gratuit", "Climatisation", "Salle de bain privée", "TV écran plat", "Service en chambre"],
        photos: [
          {
            urlPhoto: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80",
            legende: "Chambre Standard - Vue principale"
          }
        ]
      },
      {
        id: 2,
        type_chambre: 'deluxe',
        prix_base: 69000,
        capacite: 2,
        description: "Chambre spacieuse avec vue mer, petit déjeuner inclus et service en chambre. Confort supérieur garanti.",
        image_principale: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80",
        equipements: ["WiFi gratuit", "Climatisation", "Salle de bain privée", "TV écran plat", "Mini-bar", "Vue mer", "Room service"],
        photos: [
          {
            urlPhoto: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80",
            legende: "Chambre Deluxe - Vue sur la mer"
          }
        ]
      },
      {
        id: 3,
        type_chambre: 'familiale',
        prix_base: 89000,
        capacite: 4,
        description: "Suite spacieuse parfaite pour les familles avec espace de vie séparé et deux chambres. Idéale pour les séjours prolongés.",
        image_principale: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80",
        equipements: ["WiFi gratuit", "Climatisation", "Salle de bain privée", "TV écran plat", "Espace salon", "2 lits doubles", "Cuisinette"],
        photos: [
          {
            urlPhoto: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80",
            legende: "Suite Familiale - Espace de vie"
          }
        ]
      }
    ];
  }

  // ==================== MÉTHODES ADMIN ====================
  async getAllRooms() {
    try {
      const response = await api.get('/api/admin/chambres', {
        timeout: 10000
      });
      return response.data?.data ?? [];
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors du chargement des chambres';
      throw new Error(message);
    }
  }

  async getHotelRooms(hotelId, filters = {}) {
    try {
        console.log('🏨 getHotelRooms - Début, hotelId:', hotelId);
        const response = await api.get(`/api/admin/chambres/hotels/${hotelId}`, { 
          params: filters,
          timeout: 10000
        });
        const rooms = response.data?.data ?? [];
        
        console.log('📊 Chambres récupérées avec photos incluses:', rooms.length);
        
        // Les photos sont déjà incluses dans la réponse du contrôleur
        const roomsWithProcessedImages = rooms.map(room => {
            // Nettoyer l'URL de l'image principale avec la nouvelle logique
            let imagePrincipale = room.image_principale;
            if (room.image_principale && this.needsCleaning(room.image_principale)) {
              imagePrincipale = this.cleanImageUrl(room.image_principale);
            }
            if (!imagePrincipale || imagePrincipale === 'undefined' || imagePrincipale === 'null') {
              imagePrincipale = this.getDefaultImage();
            }
            
            // Nettoyer les URLs des photos
            const cleanedPhotos = (room.photos || []).map(photo => ({
                ...photo,
                urlPhoto: this.cleanImageUrl(photo.urlPhoto),
                fullUrl: this.cleanImageUrl(photo.urlPhoto),
                displayUrl: this.cleanImageUrl(photo.urlPhoto)
            }));
            
            return {
                ...room,
                image_principale: imagePrincipale,
                photos: cleanedPhotos
            };
        });
        
        console.log('✅ Chambres avec images traitées:', roomsWithProcessedImages.length);
        return roomsWithProcessedImages;
    } catch (error) {
        console.error('❌ Erreur getHotelRooms:', error);
        const message = error.response?.data?.error || 
                       error.response?.data?.message || 
                       error.message || 
                       'Erreur lors du chargement des chambres de l\'hôtel';
        throw new Error(message);
    }
  }

  async getRoomById(id) {
    try {
      const response = await api.get(`/api/admin/chambres/${id}`, {
        timeout: 10000
      });
      const room = response.data?.data ?? null;
      
      if (room) {
        // Charger les photos de la chambre
        try {
          const photos = await this.getRoomPhotos(id);
          const photoPrincipale = photos.find(p => p.estPrincipale === 1 || p.estPrincipale === true) || photos[0];
          
          room.photos = photos;
          room.image_principale = photoPrincipale?.urlPhoto || null;
          
          console.log('✅ Chambre chargée avec photos:', room);
        } catch (err) {
          console.error('❌ Erreur chargement photos:', err);
          room.photos = [];
          room.image_principale = null;
        }
      }
      
      return room;
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors du chargement de la chambre';
      throw new Error(message);
    }
  }

  // ==================== AUTRES MÉTHODES ====================
  async createRoom(roomData) {
    try {
      const payload = {
        numero: roomData.numero,
        etage: roomData.etage ?? 0,
        type_chambre: roomData.type ?? roomData.typeChambre ?? roomData.type_chambre,
        prix_base: parseFloat(roomData.prix ?? roomData.prixBase ?? roomData.prix_base ?? 0),
        capacite: parseInt(roomData.capacite ?? 1, 10),
        description: roomData.description ?? '',
        hotel_id: roomData.hotel_id ?? roomData.hotelId ?? null
      };
      
      const response = await api.post('/api/admin/chambres', payload, {
        timeout: 15000
      });
      return response.data?.data ?? response.data;
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la création de la chambre';
      throw new Error(message);
    }
  }

  async updateRoom(id, roomData) {
    try {
      const payload = {};
      if (roomData.numero !== undefined) payload.numero = roomData.numero;
      if (roomData.etage !== undefined) payload.etage = roomData.etage;
      if (roomData.type !== undefined) payload.type_chambre = roomData.type;
      if (roomData.prix !== undefined) payload.prix_base = parseFloat(roomData.prix);
      if (roomData.capacite !== undefined) payload.capacite = parseInt(roomData.capacite, 10);
      if (roomData.description !== undefined) payload.description = roomData.description;
      if (roomData.hotel_id !== undefined) payload.hotel_id = roomData.hotel_id;

      const response = await api.put(`/api/admin/chambres/${id}`, payload, {
        timeout: 15000
      });
      return response.data?.data ?? response.data;
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la mise à jour de la chambre';
      throw new Error(message);
    }
  }

  async deleteRoom(id) {
    try {
      const response = await api.delete(`/api/admin/chambres/${id}`, {
        timeout: 10000
      });
      return response.data ?? { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la suppression de la chambre';
      throw new Error(message);
    }
  }

  async getAvailableRooms(hotelId, dateArrivee, dateDepart, filters = {}) {
    try {
      const response = await api.get('/api/chambres/disponibilite', {
        params: { hotelId, dateArrivee, dateDepart, ...filters },
        timeout: 10000
      });
      return response.data?.data ?? [];
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la vérification de disponibilité';
      throw new Error(message);
    }
  }

  // Photos
  async getRoomPhotos(chambreId) {
    try {
      console.log('📸 getRoomPhotos - Début, chambreId:', chambreId);
      const response = await api.get(`/api/admin/chambres/${chambreId}/photos`, {
        timeout: 10000
      });
      
      console.log('📊 Réponse complète du backend:', response.data);
      
      const photos = response.data?.data ?? [];
      
      if (photos.length > 0) {
        console.log('🖼️ Détail de la première photo:', photos[0]);
      } else {
        console.log('⚠️ Aucune photo trouvée pour la chambre', chambreId);
      }
      
      // Nettoyer les URLs des photos
      const cleanedPhotos = photos.map(photo => {
        console.log(`🔗 Photo ${photo.id}:`, {
          urlOriginal: photo.urlPhoto,
          estPrincipale: photo.estPrincipale
        });
        
        return {
          ...photo,
          displayUrl: photo.urlPhoto,
          fullUrl: photo.urlPhoto,
          originalUrl: photo.urlPhoto
        };
      });
      
      console.log('✅ Photos nettoyées:', cleanedPhotos.length);
      return cleanedPhotos;
    } catch (error) {
      console.error('❌ Erreur getRoomPhotos:', error);
      // Ne pas throw d'erreur, retourner un tableau vide
      console.log('⚠️ Retour tableau vide pour getRoomPhotos');
      return [];
    }
  }

  async uploadRoomPhoto(chambreId, file, { legende = '', estPrincipale = false } = {}) {
    try {
      console.log('⬆️ uploadRoomPhoto - Début upload');
      console.log('Chambre:', chambreId, 'Fichier:', file.name);

      const formData = new FormData();
      formData.append('photo', file);
      formData.append('legende', legende);
      formData.append('estPrincipale', estPrincipale ? '1' : '0');

      const response = await api.post(`/api/admin/chambres/${chambreId}/photos`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000 // Upload peut prendre plus de temps
      });
      
      console.log('✅ Réponse upload:', response.data);
      
      const uploadedPhoto = response.data?.data ?? response.data;
      
      return uploadedPhoto;
    } catch (error) {
      console.error('❌ Erreur upload:', error);
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de l\'upload de la photo';
      throw new Error(message);
    }
  }

  async deleteRoomPhoto(photoId) {
    try {
      const response = await api.delete(`/api/admin/photos/${photoId}`, {
        timeout: 10000
      });
      return response.data ?? { success: true };
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la suppression de la photo';
      throw new Error(message);
    }
  }

  async setPrimaryPhoto(photoId) {
    try {
      const response = await api.put(`/api/admin/photos/${photoId}/principale`, {
        timeout: 10000
      });
      return response.data ?? response;
    } catch (error) {
      const message = error.response?.data?.error || 
                     error.response?.data?.message || 
                     error.message || 
                     'Erreur lors de la mise à jour de la photo principale';
      throw new Error(message);
    }
  }

  // Méthodes utilitaires pour les types de chambres
  getRoomTypes() {
    return [
      { value: 'simple', label: 'Chambre Simple' },
      { value: 'double', label: 'Chambre Double' },
      { value: 'suite', label: 'Suite' },
      { value: 'familiale', label: 'Chambre Familiale' },
      { value: 'luxe', label: 'Chambre de Luxe' },
      { value: 'affaires', label: 'Chambre Affaires' }
    ];
  }

  getRoomTypeLabel(type) {
    const roomType = this.getRoomTypes().find(t => t.value === type);
    return roomType ? roomType.label : type;
  }

  // Validation des données de chambre
  validateRoomData(roomData) {
    const errors = [];

    if (!roomData.numero || roomData.numero.trim() === '') {
      errors.push('Le numéro de chambre est requis');
    }

    if (!roomData.type_chambre && !roomData.typeChambre && !roomData.type) {
      errors.push('Le type de chambre est requis');
    }

    if (!roomData.prix_base && !roomData.prixBase && !roomData.prix) {
      errors.push('Le prix de base est requis');
    } else {
      const prix = parseFloat(roomData.prix_base || roomData.prixBase || roomData.prix);
      if (isNaN(prix) || prix <= 0) {
        errors.push('Le prix doit être un nombre positif');
      }
    }

    if (!roomData.capacite) {
      errors.push('La capacité est requise');
    } else {
      const capacite = parseInt(roomData.capacite, 10);
      if (isNaN(capacite) || capacite <= 0) {
        errors.push('La capacité doit être un nombre positif');
      }
    }

    if (!roomData.hotel_id && !roomData.hotelId) {
      errors.push('L\'hôtel est requis');
    }

    return errors;
  }

  // Formatage des données pour l'envoi
  formatRoomData(roomData) {
    return {
      numero: roomData.numero?.toString().trim(),
      etage: parseInt(roomData.etage ?? 0, 10),
      type_chambre: roomData.type_chambre || roomData.typeChambre || roomData.type,
      prix_base: parseFloat(roomData.prix_base || roomData.prixBase || roomData.prix || 0),
      capacite: parseInt(roomData.capacite || 1, 10),
      description: roomData.description?.trim() || '',
      hotel_id: roomData.hotel_id || roomData.hotelId
    };
  }

  /**
   * CORRECTION : Vérifier si une image existe
   */
  async checkImageExists(url) {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      return response.ok;
    } catch (error) {
      console.log('❌ Image non accessible:', url);
      return false;
    }
  }

  /**
   * CORRECTION : Méthode pour valider et corriger les URLs d'images - OPTIMISÉE
   */
  async validateAndFixImageUrl(url, roomId) {
    if (!url) {
      return this.getDefaultImage();
    }

    try {
      // Nettoyer l'URL d'abord avec protection anti-boucle
      const cleanUrl = this.cleanImageUrl(url);
      
      // CORRECTION : Timeout très court pour la vérification
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(cleanUrl, { 
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log('✅ Image valide:', cleanUrl);
        return cleanUrl;
      } else {
        console.log('❌ Image non valide, utilisation image par défaut:', cleanUrl);
        return this.getDefaultImage();
      }
    } catch (error) {
      console.log('❌ Erreur vérification image, utilisation défaut:', error.message);
      return this.getDefaultImage();
    }
  }
}

// Exporter une instance unique de la classe
const chambreServiceInstance = new ChambreService();
export default chambreServiceInstance;