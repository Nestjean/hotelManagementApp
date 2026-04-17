// src/pages/public/RoomListPage.jsx
import React, { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import chambreService from '../../services/chambreService'
import publicHotelService from '../../services/publicHotelService'
import reservationService from '../../services/reservationService'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function RoomListPage() {
  const { hotelId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  
  // Récupérer les paramètres de recherche
  const searchParams = React.useMemo(() => location.state?.searchParams || {}, [location.state?.searchParams]);
  const dates = React.useMemo(() => location.state?.dates || {}, [location.state?.dates]);

  const [hotel, setHotel] = useState(null)
  const [allRooms, setAllRooms] = useState([])
  const [availableRooms, setAvailableRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [error, setError] = useState(null)
  const [filteredRooms, setFilteredRooms] = useState([])
  const [filters, setFilters] = useState({
    type: '',
    minPrice: '',
    maxPrice: '',
    capacity: ''
  })
  const [viewMode, setViewMode] = useState('grid') // 'grid' ou 'list'
  const [showFilters, setShowFilters] = useState(true)

  // Fonction de fallback pour les images
  const handleImageError = (e, roomId) => {
    console.log(`🖼️ Erreur image chambre ${roomId}, utilisation image par défaut`);
    e.target.src = chambreService.getDefaultImage();
    e.target.onerror = null;
  };

  // Fonction pour vérifier la disponibilité de chaque chambre
  const checkRoomsAvailability = useCallback(async (rooms, checkIn, checkOut) => {
    if (!checkIn || !checkOut) {
      console.log('📅 Dates manquantes pour vérification disponibilité');
      return rooms.map(room => ({ ...room, disponible: true }));
    }

    setAvailabilityLoading(true);
    console.log('🔍 Vérification disponibilité pour toutes les chambres:', {
      nombreChambres: rooms.length,
      checkIn,
      checkOut
    });

    try {
      const availabilityPromises = rooms.map(async (room) => {
        try {
          const availability = await reservationService.checkChambreAvailability(
            room.id,
            checkIn,
            checkOut
          );
          
          console.log(`📊 Chambre ${room.id} - Disponible:`, availability.disponible);
          
          return {
            ...room,
            disponible: availability.disponible,
            availabilityChecked: true
          };
        } catch (error) {
          console.error(`❌ Erreur vérification chambre ${room.id}:`, error);
          return {
            ...room,
            disponible: true,
            availabilityChecked: false,
            availabilityError: error.message
          };
        }
      });

      const roomsWithAvailability = await Promise.all(availabilityPromises);
      const availableRoomsList = roomsWithAvailability.filter(room => room.disponible);
      
      console.log('✅ Chambres disponibles trouvées:', {
        total: rooms.length,
        disponibles: availableRoomsList.length,
        nonDisponibles: rooms.length - availableRoomsList.length
      });

      setAvailabilityLoading(false);
      return availableRoomsList;

    } catch (error) {
      console.error('❌ Erreur générale vérification disponibilité:', error);
      setAvailabilityLoading(false);
      return rooms.map(room => ({ ...room, disponible: true }));
    }
  }, []);

  // Fonction de chargement principale
  const fetchData = useCallback(async () => {
    let isMounted = true;
    let loadingTimeout;
    
    try {
      setLoading(true);
      setError(null);
      
      loadingTimeout = setTimeout(() => {
        if (isMounted) {
          console.warn('⏱️ Timeout de sécurité - Arrêt du chargement');
          setLoading(false);
          setError('Timeout lors du chargement. Veuillez réessayer.');
        }
      }, 15000);
      
      const effectiveHotelId = hotelId || '9';
      console.log('🔄 Début chargement données pour hotel:', effectiveHotelId);
      
      const [hotelData, roomsData] = await Promise.all([
        publicHotelService.getHotelById(effectiveHotelId).catch(err => {
          console.log('⚠️ Erreur chargement hôtel:', err.message);
          return {
            id: effectiveHotelId,
            nom: "Amazone Hotel Tuléar",
            description: "Votre oasis de confort au cœur de Tuléar.",
            ville: "Tuléar"
          };
        }),
        chambreService.getPublicRooms(effectiveHotelId).catch(err => {
          console.error('❌ Erreur chargement chambres:', err.message);
          return [];
        })
      ]);

      if (!isMounted) return;

      console.log('✅ Hôtel chargé:', hotelData?.nom || 'Non trouvé');
      console.log('📊 Chambres récupérées:', Array.isArray(roomsData) ? roomsData.length : 0);

      setHotel(hotelData);

      let finalRooms = [];
      
      if (Array.isArray(roomsData) && roomsData.length > 0) {
        console.log('✅ Traitement de', roomsData.length, 'chambres');
        
        finalRooms = roomsData.map(room => {
          try {
            let imageUrl = chambreService.getDefaultImage();
            
            if (room.image_principale && 
                room.image_principale !== chambreService.getDefaultImage() &&
                room.image_principale !== 'undefined' && 
                room.image_principale !== 'null') {
              
              if (chambreService.needsCleaning && chambreService.needsCleaning(room.image_principale)) {
                imageUrl = chambreService.cleanImageUrl(room.image_principale);
              } else {
                imageUrl = room.image_principale;
              }
            }
            
            if (!imageUrl || imageUrl === 'undefined' || imageUrl === 'null') {
              imageUrl = chambreService.getDefaultImage();
            }
            
            return {
              id: room.id_chambre || room.id,
              name: chambreService.getRoomTypeLabel(room.type_chambre) || room.type_chambre,
              description: room.description || `Chambre ${room.type_chambre} confortable.`,
              price: parseFloat(room.prix_base) || 45000,
              image: imageUrl,
              capacity: room.capacite || 2,
              type: room.type_chambre,
              size: `${20 + (room.capacite || 2) * 5} m²`,
              features: room.equipements || ['WiFi gratuit', 'Climatisation', 'Salle de bain privée'],
              disponible: true,
              availabilityChecked: false
            };
          } catch (transformError) {
            console.error('❌ Erreur transformation chambre:', transformError);
            return {
              id: room?.id || Date.now(),
              name: 'Chambre Standard',
              description: 'Chambre confortable.',
              price: 45000,
              image: chambreService.getDefaultImage(),
              capacity: 2,
              type: 'standard',
              size: '25 m²',
              features: ['WiFi gratuit', 'Climatisation'],
              disponible: true,
              availabilityChecked: false
            };
          }
        });
      } else {
        console.log('⚠️ Aucune chambre récupérée, utilisation des données statiques');
        const staticRooms = chambreService.getStaticRooms ? chambreService.getStaticRooms(effectiveHotelId) : [];
        finalRooms = staticRooms.map(room => ({
          id: room.id,
          name: chambreService.getRoomTypeLabel(room.type_chambre) || room.type_chambre,
          description: room.description,
          price: parseFloat(room.prix_base),
          image: room.image_principale || chambreService.getDefaultImage(),
          capacity: room.capacite,
          type: room.type_chambre,
          size: `${20 + room.capacite * 5} m²`,
          features: room.equipements,
          disponible: true,
          availabilityChecked: false
        }));
      }
      
      console.log('🏨 Chambres transformées avec succès:', finalRooms.length);
      setAllRooms(finalRooms);
      
      if (dates.checkIn && dates.checkOut) {
        console.log('📅 Vérification disponibilité avec dates:', dates);
        const availableRoomsList = await checkRoomsAvailability(finalRooms, dates.checkIn, dates.checkOut);
        setAvailableRooms(availableRoomsList);
        setFilteredRooms(availableRoomsList);
      } else {
        console.log('⚠️ Pas de dates de recherche, affichage de toutes les chambres');
        setAvailableRooms(finalRooms);
        setFilteredRooms(finalRooms);
      }
      
    } catch (err) {
      if (!isMounted) return;
      
      console.error('❌ Erreur générale:', err.message);
      setError('Chargement des chambres échoué. Affichage des chambres par défaut.');
      
      const fallbackRooms = [
        {
          id: 1,
          name: 'Chambre Standard',
          description: 'Chambre confortable avec tout le nécessaire pour un séjour agréable.',
          price: 45000,
          image: chambreService.getDefaultImage(),
          capacity: 2,
          type: 'standard',
          size: '25 m²',
          features: ['WiFi gratuit', 'Climatisation', 'Salle de bain privée'],
          disponible: true,
          availabilityChecked: true
        }
      ];
      
      setAllRooms(fallbackRooms);
      setAvailableRooms(fallbackRooms);
      setFilteredRooms(fallbackRooms);
    } finally {
      if (isMounted) {
        clearTimeout(loadingTimeout);
        setLoading(false);
        console.log('🏁 Chargement terminé');
      }
    }
  }, [hotelId, dates, checkRoomsAvailability]);

  // Recharger quand les dates changent
  useEffect(() => {
    let isMounted = true;
    
    const executeFetch = async () => {
      await fetchData();
    };
    
    if (isMounted) {
      executeFetch();
    }
    
    return () => {
      isMounted = false;
    };
  }, [fetchData]);

  // Re-vérifier la disponibilité quand les dates changent
  useEffect(() => {
    if (dates.checkIn && dates.checkOut && allRooms.length > 0) {
      console.log('🔄 Re-vérification disponibilité pour nouvelles dates:', dates);
      const recheckAvailability = async () => {
        const availableRoomsList = await checkRoomsAvailability(allRooms, dates.checkIn, dates.checkOut);
        setAvailableRooms(availableRoomsList);
        setFilteredRooms(availableRoomsList);
      };
      
      recheckAvailability();
    }
  }, [dates.checkIn, dates.checkOut, allRooms, checkRoomsAvailability]);

  // Fonctions de filtrage
  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    
    setTimeout(() => applyFilters(newFilters), 10);
  }

  const applyFilters = (filterParams) => {
    let filtered = [...availableRooms];
    
    if (filterParams.type) {
      filtered = filtered.filter(room => room.type === filterParams.type);
    }
    
    if (filterParams.minPrice) {
      filtered = filtered.filter(room => room.price >= parseFloat(filterParams.minPrice));
    }
    
    if (filterParams.maxPrice) {
      filtered = filtered.filter(room => room.price <= parseFloat(filterParams.maxPrice));
    }
    
    if (filterParams.capacity) {
      filtered = filtered.filter(room => room.capacity >= parseInt(filterParams.capacity));
    }
    
    setFilteredRooms(filtered);
  }

  const resetFilters = () => {
    setFilters({
      type: '',
      minPrice: '',
      maxPrice: '',
      capacity: ''
    });
    setFilteredRooms(availableRooms);
  }

  const handleBookRoom = (roomId) => {
    const searchData = {
      dateArrivee: dates.checkIn || '',
      dateDepart: dates.checkOut || '',
      nombreAdultes: searchParams.guests || 2,
      nombreEnfants: 0
    };

    localStorage.setItem('searchData', JSON.stringify(searchData));

    console.log('📤 Navigation depuis RoomList:', {
      hotelId: hotelId,
      roomId: roomId
    });

    navigate(`/booking/${hotelId}/${roomId}`, {
      state: {
        hotelId: hotelId,
        roomId: roomId,
        searchData
      }
    });
  }

  // Types de chambres uniques pour les filtres
  const roomTypes = [...new Set(availableRooms.map(room => room.type))];

  // Animations variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    },
    hover: {
      y: -8,
      boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
      transition: {
        duration: 0.3,
        ease: "easeOut"
      }
    }
  };

  // Affichage du loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
        <div className="container mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <LoadingSpinner size="lg" />
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-6 text-gray-600 text-lg font-medium"
            >
              Chargement des chambres...
            </motion.p>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "200px" }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mt-4"
            />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* En-tête avec animation */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-block mb-4"
          >
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 text-sm font-semibold">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              {hotel?.ville || "Tuléar"}
            </span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent"
          >
            {hotel?.nom || "Amazone Hotel Tuléar"}
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
          >
            {hotel?.description || "Découvrez notre sélection de chambres soigneusement conçues pour votre confort"}
          </motion.p>
          
          {/* Informations de recherche avec design amélioré */}
          <AnimatePresence mode="wait">
            {dates.checkIn && dates.checkOut && (
              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ delay: 0.5 }}
                className="relative mt-8 mx-auto max-w-4xl"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl blur-xl opacity-20"></div>
                <div className="relative bg-white/80 backdrop-blur-xl border border-green-200/50 rounded-2xl p-6 shadow-xl">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3 text-gray-700">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Dates de séjour</p>
                        <p className="font-semibold">{dates.checkIn} → {dates.checkOut}</p>
                      </div>
                    </div>
                    
                    <div className="hidden md:block w-px h-12 bg-gray-300"></div>
                    
                    <div className="flex items-center gap-3 text-gray-700">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Voyageurs</p>
                        <p className="font-semibold">{searchParams.guests || 2} personne{(searchParams.guests || 2) > 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    
                    <div className="hidden md:block w-px h-12 bg-gray-300"></div>
                    
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Disponibles</p>
                        <p className="font-bold text-green-600 text-xl">{availableRooms.length}</p>
                      </div>
                    </div>
                  </div>
                  
                  {availabilityLoading && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex items-center justify-center mt-4 pt-4 border-t border-green-200"
                    >
                      <LoadingSpinner size="small" />
                      <span className="text-green-700 text-sm ml-3 font-medium">Vérification en temps réel...</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {(!dates.checkIn || !dates.checkOut) && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="relative mt-8 mx-auto max-w-3xl"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-2xl blur-xl opacity-20"></div>
                <div className="relative bg-white/80 backdrop-blur-xl border border-blue-200/50 rounded-2xl p-6 shadow-xl">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-100 rounded-xl">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-1">Sélectionnez vos dates</h3>
                      <p className="text-gray-600 text-sm">
                        Choisissez vos dates de séjour pour voir la disponibilité en temps réel et les meilleurs tarifs.
                        {allRooms.length > 0 && (
                          <span className="block mt-2 font-medium text-blue-600">
                            {allRooms.length} chambre{allRooms.length > 1 ? 's' : ''} disponible{allRooms.length > 1 ? 's' : ''} dans cet établissement
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 mx-auto max-w-2xl bg-yellow-50 border border-yellow-200 rounded-xl p-4 shadow-lg"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-yellow-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p className="text-yellow-800 text-sm font-medium">{error}</p>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Filtres avec design moderne */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur-2xl opacity-10"></div>
            <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200/50 overflow-hidden">
              {/* En-tête des filtres */}
              <div className="flex justify-between items-center p-6 border-b border-gray-200/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50">
                <div className="flex items-center gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowFilters(!showFilters)}
                    className="p-2 hover:bg-white rounded-xl transition-colors"
                  >
                    <svg className={`w-6 h-6 text-gray-700 transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </motion.button>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Filtres</h2>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {filteredRooms.length} résultat{filteredRooms.length > 1 ? 's' : ''}
                      {availableRooms.length > 0 && availableRooms.length !== allRooms.length && (
                        <span className="text-green-600 font-semibold ml-1">
                          • {availableRooms.length} disponible{availableRooms.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Toggle vue */}
                  <div className="flex items-center bg-gray-100 rounded-xl p-1">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-md text-blue-600' : 'text-gray-500'}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-md text-blue-600' : 'text-gray-500'}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                    </motion.button>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={resetFilters}
                    className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 text-gray-700 rounded-xl font-semibold transition-all shadow-sm"
                  >
                    Réinitialiser
                  </motion.button>
                </div>
              </div>

              {/* Contenu des filtres */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Type de chambre */}
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Type de chambre
                          </label>
                          <select
                            value={filters.type}
                            onChange={(e) => handleFilterChange('type', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white hover:border-gray-300"
                          >
                            <option value="">Tous les types</option>
                            {roomTypes.map(type => (
                              <option key={type} value={type}>
                                {chambreService.getRoomTypeLabel(type)}
                              </option>
                            ))}
                          </select>
                        </motion.div>
                        
                        {/* Prix minimum */}
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Prix minimum (Ar)
                          </label>
                          <input
                            type="number"
                            value={filters.minPrice}
                            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                            placeholder="0"
                            min="0"
                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                          />
                        </motion.div>
                        
                        {/* Prix maximum */}
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Prix maximum (Ar)
                          </label>
                          <input
                            type="number"
                            value={filters.maxPrice}
                            onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                            placeholder="200000"
                            min="0"
                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all hover:border-gray-300"
                          />
                        </motion.div>
                        
                        {/* Capacité */}
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="space-y-2"
                        >
                          <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            Capacité minimum
                          </label>
                          <select
                            value={filters.capacity}
                            onChange={(e) => handleFilterChange('capacity', e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white hover:border-gray-300"
                          >
                            <option value="">Toutes</option>
                            <option value="1">1 personne</option>
                            <option value="2">2 personnes</option>
                            <option value="3">3 personnes</option>
                            <option value="4">4 personnes ou plus</option>
                          </select>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Liste des chambres */}
        <AnimatePresence mode="wait">
          {filteredRooms.length > 0 ? (
            <motion.div
              key={viewMode}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className={viewMode === 'grid' ? 'grid grid-cols-1 lg:grid-cols-2 gap-8' : 'space-y-6'}
            >
              {filteredRooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  variants={viewMode === 'grid' ? itemVariants : cardVariants}
                  whileHover="hover"
                  className="group"
                >
                  {viewMode === 'list' ? (
                    // Vue Liste
                    <div className="relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative grid grid-cols-1 md:grid-cols-3 gap-0">
                        {/* Image */}
                        <div className="relative md:col-span-1 h-64 md:h-auto overflow-hidden">
                          <motion.img
                            whileHover={{ scale: 1.1 }}
                            transition={{ duration: 0.4 }}
                            src={room.image}
                            alt={room.name}
                            className="w-full h-full object-cover"
                            onError={(e) => handleImageError(e, room.id)}
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          
                          {/* Badge prix sur l'image */}
                          <motion.div
                            initial={{ scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg"
                          >
                            <p className="text-2xl font-bold text-blue-600">{room.price.toLocaleString()}</p>
                            <p className="text-xs text-gray-500 font-medium">Ar / nuit</p>
                          </motion.div>
                        </div>
                        
                        {/* Contenu */}
                        <div className="md:col-span-2 p-8">
                          <div className="flex flex-col h-full">
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-4">
                                <div className="flex-1">
                                  <h3 className="text-3xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">{room.name}</h3>
                                  
                                  {/* Badges de statut */}
                                  <div className="flex flex-wrap gap-2 mb-3">
                                    {dates.checkIn && dates.checkOut && (
                                      <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold shadow-sm ${
                                          room.disponible 
                                            ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white' 
                                            : 'bg-gradient-to-r from-red-400 to-pink-500 text-white'
                                        }`}
                                      >
                                        <span className={`w-2 h-2 rounded-full mr-2 animate-pulse ${
                                          room.disponible ? 'bg-white' : 'bg-white'
                                        }`}></span>
                                        {room.disponible ? 'Disponible' : 'Complet'}
                                      </motion.span>
                                    )}
                                    {!room.availabilityChecked && dates.checkIn && dates.checkOut && (
                                      <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold shadow-sm">
                                        <span className="w-2 h-2 rounded-full bg-white mr-2 animate-pulse"></span>
                                        À vérifier
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              <p className="text-gray-600 mb-6 leading-relaxed">{room.description}</p>
                              
                              {/* Caractéristiques */}
                              <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group-hover:bg-blue-50 transition-colors">
                                  <div className="p-2 bg-white rounded-lg shadow-sm">
                                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 font-medium">Capacité</p>
                                    <p className="text-sm font-bold text-gray-800">{room.capacity} pers.</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group-hover:bg-purple-50 transition-colors">
                                  <div className="p-2 bg-white rounded-lg shadow-sm">
                                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
                                    </svg>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500 font-medium">Surface</p>
                                    <p className="text-sm font-bold text-gray-800">{room.size}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Équipements */}
                              <div className="mb-6">
                                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                  <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  Équipements inclus
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {room.features.map((feature, idx) => (
                                    <motion.span
                                      key={idx}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      transition={{ delay: idx * 0.05 }}
                                      className="px-3 py-1.5 bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 text-sm rounded-full font-medium border border-blue-100 hover:shadow-md transition-shadow"
                                    >
                                      {feature}
                                    </motion.span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                              <div className="text-sm text-gray-500 font-medium">
                                <span className="inline-flex items-center gap-2">
                                  <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                  Chambre {room.type}
                                </span>
                              </div>
                              
                              <div className="flex gap-3">
                                <Link
                                  to={`/hotels/${hotelId || '9'}/chambres/${room.id}`}
                                >
                                  <motion.button
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                                  >
                                    Détails
                                  </motion.button>
                                </Link>
                                <motion.button
                                  whileHover={{ scale: 1.05, y: -2 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleBookRoom(room.id)}
                                  disabled={!room.disponible && room.availabilityChecked}
                                  className={`px-6 py-3 rounded-xl font-bold shadow-lg transition-all ${
                                    (!room.disponible && room.availabilityChecked)
                                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                      : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white hover:shadow-xl'
                                  }`}
                                >
                                  {(!room.disponible && room.availabilityChecked) ? 'Indisponible' : 'Réserver'}
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Vue Grille
                    <div className="relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 h-full flex flex-col">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      
                      {/* Image */}
                      <div className="relative h-64 overflow-hidden">
                        <motion.img
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.4 }}
                          src={room.image}
                          alt={room.name}
                          className="w-full h-full object-cover"
                          onError={(e) => handleImageError(e, room.id)}
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                        
                        {/* Prix sur l'image */}
                        <motion.div
                          initial={{ scale: 0, rotate: -45 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-lg"
                        >
                          <p className="text-xl font-bold text-blue-600">{room.price.toLocaleString()}</p>
                          <p className="text-xs text-gray-500">Ar / nuit</p>
                        </motion.div>

                        {/* Badges statut */}
                        {dates.checkIn && dates.checkOut && (
                          <motion.div
                            initial={{ x: -50, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="absolute bottom-4 left-4"
                          >
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${
                              room.disponible 
                                ? 'bg-gradient-to-r from-green-400 to-emerald-500 text-white' 
                                : 'bg-gradient-to-r from-red-400 to-pink-500 text-white'
                            }`}>
                              <span className={`w-2 h-2 rounded-full mr-2 animate-pulse ${
                                room.disponible ? 'bg-white' : 'bg-white'
                              }`}></span>
                              {room.disponible ? 'Disponible' : 'Complet'}
                            </span>
                          </motion.div>
                        )}
                      </div>
                      
                      {/* Contenu */}
                      <div className="relative p-6 flex-1 flex flex-col">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">{room.name}</h3>
                          <p className="text-gray-600 mb-4 leading-relaxed line-clamp-2">{room.description}</p>
                          
                          {/* Caractéristiques */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <div className="p-1.5 bg-white rounded-md shadow-sm">
                                <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                                </svg>
                              </div>
                              <span className="text-sm font-semibold text-gray-700">{room.capacity} pers.</span>
                            </div>
                            
                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <div className="p-1.5 bg-white rounded-md shadow-sm">
                                <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
                                </svg>
                              </div>
                              <span className="text-sm font-semibold text-gray-700">{room.size}</span>
                            </div>
                          </div>

                          {/* Équipements (limités) */}
                          <div className="flex flex-wrap gap-2 mb-4">
                            {room.features.slice(0, 3).map((feature, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 text-xs rounded-full font-medium border border-blue-100"
                              >
                                {feature}
                              </span>
                            ))}
                            {room.features.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                                +{room.features.length - 3}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-4 border-t border-gray-100">
                          <Link
                            to={`/hotels/${hotelId || '9'}/chambres/${room.id}`}
                            className="flex-1"
                          >
                            <motion.button
                              whileHover={{ scale: 1.02, y: -2 }}
                              whileTap={{ scale: 0.98 }}
                              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
                            >
                              Voir
                            </motion.button>
                          </Link>
                          <motion.button
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => handleBookRoom(room.id)}
                            disabled={!room.disponible && room.availabilityChecked}
                            className={`flex-1 px-4 py-3 rounded-xl font-bold shadow-md transition-all ${
                              (!room.disponible && room.availabilityChecked)
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white hover:shadow-lg'
                            }`}
                          >
                            Réserver
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          ) : (
            /* Message si aucun résultat */
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center py-20"
            >
              <div className="relative max-w-2xl mx-auto">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-3xl blur-3xl opacity-10"></div>
                <div className="relative bg-white rounded-3xl shadow-2xl p-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto mb-6 flex items-center justify-center"
                  >
                    <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </motion.div>
                  
                  <motion.h3 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-3xl font-bold text-gray-800 mb-4"
                  >
                    Aucune chambre trouvée
                  </motion.h3>
                  
                  <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-gray-600 mb-8 text-lg"
                  >
                    {availableRooms.length === 0 && dates.checkIn && dates.checkOut
                      ? "Aucune chambre n'est disponible pour les dates sélectionnées. Veuillez essayer d'autres dates."
                      : "Aucune chambre ne correspond aux critères de filtrage sélectionnés."}
                  </motion.p>
                  
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                  >
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={resetFilters}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                    >
                      {availableRooms.length === 0 ? 'Changer les dates' : 'Réinitialiser les filtres'}
                    </motion.button>
                    {availableRooms.length === 0 && (
                      <Link to="/search">
                        <motion.button
                          whileHover={{ scale: 1.05, y: -2 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-8 py-4 border-2 border-blue-500 text-blue-600 hover:bg-blue-50 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                        >
                          Nouvelle recherche
                        </motion.button>
                      </Link>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CTA de contact */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-16"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-4xl blur-3xl opacity-10"></div>
            <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200/50 p-12">
              <motion.h3 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="text-3xl font-bold text-gray-800 mb-4"
              >
                Vous ne trouvez pas ce que vous cherchez ?
              </motion.h3>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="text-gray-600 mb-8 text-lg max-w-2xl mx-auto leading-relaxed"
              >
                Notre équipe est à votre disposition pour répondre à toutes vos questions et vous aider à trouver la chambre parfaite pour votre séjour.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link to="/contact">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                  >
                    Nous contacter
                  </motion.button>
                </Link>
                <Link to="/">
                  <motion.button
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 border-2 border-blue-500 text-blue-600 hover:bg-blue-50 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
                  >
                    Retour à l'accueil
                  </motion.button>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}