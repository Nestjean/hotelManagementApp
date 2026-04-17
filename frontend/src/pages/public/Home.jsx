// src/pages/public/Home.jsx
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import publicHotelService from '../../services/publicHotelService'
import chambreService from '../../services/chambreService'
import avisService from '../../services/avisService'
import { useClientAuth } from '../../contexts/ClientAuthContext';
import reservationService from '../../services/reservationService'

export default function Home() {
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [featuredRooms, setFeaturedRooms] = useState([])
  const [roomsLoading, setRoomsLoading] = useState(false)
  const [searchParams, setSearchParams] = useState({
    destination: 'Tuléar',
    checkIn: '',
    checkOut: '',
    adultes: 2,
    enfants: 0
  })
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [availabilityChecked, setAvailabilityChecked] = useState(false)
  
  const [avis, setAvis] = useState([])
  const [avisLoading, setAvisLoading] = useState(false)
  const [showAvisForm, setShowAvisForm] = useState(false)
  const [newAvis, setNewAvis] = useState({
    note: 5,
    commentaire: ''
  })
  const [submittingAvis, setSubmittingAvis] = useState(false)
  const [avisError, setAvisError] = useState(null)
  const [avisSuccess, setAvisSuccess] = useState(null)

  const { isAuthenticated, client } = useClientAuth();
  const navigate = useNavigate()

  const hotelData = {
    id: 1,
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

  useEffect(() => {
    async function fetchHotel() {
      try {
        console.log('🏨 Début du chargement public des hôtels...');
        const hotels = await publicHotelService.getAllHotels()
        console.log('📊 Hôtels publics récupérés:', hotels);
        
        let selectedHotel;
        
        if (hotels && hotels.length > 0) {
          selectedHotel = hotels.find(hotel => hotel.id === 9) || hotels[0];
          console.log('✅ Hôtel public sélectionné:', selectedHotel);
        } else {
          console.log('⚠️ Aucun hôtel trouvé, utilisation des données statiques');
          selectedHotel = publicHotelService.getStaticHotelData().find(hotel => hotel.id === 9) || 
                         publicHotelService.getStaticHotelData()[0];
        }
        
        setHotel(selectedHotel)
        await fetchFeaturedRooms(selectedHotel.id)
        await fetchAvis(selectedHotel.id)
      } catch (err) {
        console.error('❌ Erreur fetch hotel public:', err)
        const staticHotels = publicHotelService.getStaticHotelData();
        const fallbackHotel = staticHotels.find(hotel => hotel.id === 9) || staticHotels[0];
        setHotel(fallbackHotel)
        await fetchFeaturedRooms(fallbackHotel.id)
        await fetchAvis(fallbackHotel.id)
      } finally {
        setLoading(false)
      }
    }
    fetchHotel()
  }, [])

  const fetchAvis = async (hotelId) => {
    try {
      setAvisLoading(true);
      console.log('📝 Chargement des avis pour l\'hôtel:', hotelId);
      
      const avisData = await avisService.getAvisByHotel(hotelId);
      setAvis(avisData);
      console.log('✅ Avis chargés:', avisData.length);
    } catch (error) {
      console.error('❌ Erreur chargement avis:', error);
      setAvis(avisService.getStaticAvis());
    } finally {
      setAvisLoading(false);
    }
  };

  const handleAddAvis = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setAvisError('Vous devez être connecté pour laisser un avis.');
      return;
    }

    if (!newAvis.commentaire.trim()) {
      setAvisError('Veuillez saisir un commentaire.');
      return;
    }

    try {
      setSubmittingAvis(true);
      setAvisError(null);
      setAvisSuccess(null);
      
      const avisData = {
        note: newAvis.note,
        commentaire: newAvis.commentaire.trim()
      };

      console.log('📤 Envoi de l\'avis:', avisData);

      const nouvelAvis = await avisService.addAvis(hotel?.id || 9, avisData);
      
      console.log('✅ Avis sauvegardé en base de données:', nouvelAvis);

      await fetchAvis(hotel?.id || 9);
      
      setNewAvis({ note: 5, commentaire: '' });
      setShowAvisForm(false);
      setAvisSuccess('Votre avis a été ajouté avec succès ! Il sera visible après modération.');
      
      setTimeout(() => setAvisSuccess(null), 5000);
      
    } catch (error) {
      console.error('❌ Erreur ajout avis:', error);
      setAvisError(error.message || 'Erreur lors de l\'ajout de l\'avis. Veuillez réessayer.');
    } finally {
      setSubmittingAvis(false);
    }
  };

  const fetchFeaturedRooms = async (hotelId) => {
    try {
      setRoomsLoading(true)
      console.log('🔄 Début du chargement des chambres pour hotelId:', hotelId);
      
      let rooms = [];
      
      try {
        console.log('🔗 Tentative de récupération via API publique...');
        rooms = await chambreService.getPublicRooms(hotelId);
        console.log('🏨 Chambres publiques récupérées:', rooms);
      } catch (apiError) {
        console.log('❌ Erreur API chambres publiques, utilisation des données statiques:', apiError.message);
        rooms = await chambreService.getPublicRooms(hotelId);
      }

      const transformedRooms = rooms.slice(0, 3).map(room => {
        console.log('🔍 Traitement de la chambre:', {
          id: room.id,
          image_principale: room.image_principale,
          photos: room.photos
        });
        
        let cleanImage = chambreService.getDefaultImage();
        
        if (room.image_principale && room.image_principale !== chambreService.getDefaultImage()) {
          cleanImage = chambreService.cleanImageUrl(room.image_principale);
          console.log('🖼️ Utilisation image_principale pour chambre', room.id, ':', cleanImage);
        } 
        else if (room.photos && room.photos.length > 0 && room.photos[0].urlPhoto) {
          cleanImage = chambreService.cleanImageUrl(room.photos[0].urlPhoto);
          console.log('🖼️ Utilisation première photo pour chambre', room.id, ':', cleanImage);
        }
        else {
          cleanImage = chambreService.getDefaultImage();
          console.log('🖼️ Utilisation image par défaut pour chambre', room.id);
        }
        
        if (!cleanImage || cleanImage === 'undefined' || cleanImage === 'null') {
          cleanImage = chambreService.getDefaultImage();
          console.log('🔄 Image finale invalide, utilisation image par défaut');
        }
        
        console.log('✅ Image finale pour chambre', room.id, ':', cleanImage);
        
        return {
          id: room.id,
          name: chambreService.getRoomTypeLabel(room.type_chambre) || room.type_chambre,
          description: room.description || `Chambre ${room.type_chambre} confortable avec tout le nécessaire pour un séjour agréable.`,
          price: parseFloat(room.prix_base) || 45000,
          image: cleanImage,
          capacity: room.capacite || 2,
          features: room.equipements || ['WiFi gratuit', 'Climatisation', 'Salle de bain privée'],
          hotelId: hotelId,
          _original: {
            image_principale: room.image_principale,
            photos: room.photos
          }
        }
      })
      
      console.log('✅ Chambres transformées avec images réelles:', transformedRooms)
      setFeaturedRooms(transformedRooms)
    } catch (err) {
      console.error('❌ Erreur lors du chargement des chambres:', err)
      console.log('🔄 Utilisation des chambres statiques de fallback');
      
      const staticRooms = chambreService.getStaticRooms(hotelId);
      const fallbackRooms = staticRooms.slice(0, 3).map(room => {
        const roomImage = room.image_principale || chambreService.getDefaultImage();
        
        return {
          id: room.id,
          name: chambreService.getRoomTypeLabel(room.type_chambre),
          description: room.description,
          price: parseFloat(room.prix_base),
          image: roomImage,
          capacity: room.capacite,
          features: room.equipements,
          hotelId: hotelId
        }
      });
      
      setFeaturedRooms(fallbackRooms)
    } finally {
      setRoomsLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    
    if (!searchParams.checkIn || !searchParams.checkOut) {
      alert('Veuillez sélectionner les dates d\'arrivée et de départ')
      return
    }
    
    if (new Date(searchParams.checkIn) >= new Date(searchParams.checkOut)) {
      alert('La date d\'arrivée doit être avant la date de départ')
      return
    }

    try {
      setSearchLoading(true)
      setAvailabilityChecked(false)
      console.log('🔍 Recherche directe avec params:', searchParams)

      const allRooms = await chambreService.getPublicRooms(hotel?.id || 9)
      console.log('🏨 Toutes les chambres récupérées:', allRooms.length)

      const roomsWithAvailability = await Promise.all(
        allRooms.map(async (room) => {
          try {
            console.log(`🔍 Vérification disponibilité chambre ${room.id}...`)
            const availability = await reservationService.checkChambreAvailability(
              room.id,
              searchParams.checkIn,
              searchParams.checkOut
            )
            
            return {
              ...room,
              disponible: availability.disponible,
              availabilityChecked: true
            }
          } catch (error) {
            console.error(`❌ Erreur vérification chambre ${room.id}:`, error)
            return {
              ...room,
              disponible: false,
              availabilityChecked: false,
              availabilityError: error.message
            }
          }
        })
      )

      const availableRooms = roomsWithAvailability.filter(room => room.disponible === true)
      
      console.log('📊 Résultats disponibilité:', {
        total: allRooms.length,
        disponibles: availableRooms.length,
        nonDisponibles: allRooms.length - availableRooms.length
      })

      setSearchResults(availableRooms)
      setAvailabilityChecked(true)

    } catch (error) {
      console.error('❌ Erreur lors de la recherche:', error)
      try {
        console.log('🔄 Utilisation des chambres standards comme fallback')
        const allRooms = await chambreService.getPublicRooms(hotel?.id || 9)
        setSearchResults(allRooms.slice(0, 3))
        setAvailabilityChecked(false)
      } catch (fallbackError) {
        console.error('❌ Erreur fallback:', fallbackError)
        setSearchResults([])
        setAvailabilityChecked(false)
        alert('Erreur lors de la vérification de disponibilité')
      }
    } finally {
      setSearchLoading(false)
    }
  }

  const handleInputChange = (field, value) => {
    if (field === 'adultes' || field === 'enfants') {
      value = parseInt(value) || 0
      if (value < 0) value = 0
      if (field === 'adultes' && value < 1) value = 1
    }
    
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }))
  }

  useEffect(() => {
    const getDefaultDates = () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const dayAfter = new Date()
      dayAfter.setDate(dayAfter.getDate() + 2)
      
      return {
        checkIn: tomorrow.toISOString().split('T')[0],
        checkOut: dayAfter.toISOString().split('T')[0]
      }
    }

    const defaultDates = getDefaultDates()
    setSearchParams(prev => ({
      ...prev,
      checkIn: defaultDates.checkIn,
      checkOut: defaultDates.checkOut
    }))
  }, [])

  const handleReserver = () => {
    navigate('/search')
  }

  const handleNotreHotel = () => {
    navigate('/hotels')
  }

  const handleContact = () => {
    navigate('/contact')
  }

  const handleVoirDetails = (roomId) => {
    if (hotel?.id) {
      navigate(`/hotels/${hotel.id}/chambres/${roomId}`)
    } else {
      console.error('❌ Impossible de naviguer: ID hôtel manquant');
    }
  }

  const handleVoirToutesChambres = () => {
    if (hotel?.id) {
      navigate(`/hotels/${hotel.id}/chambres`)
    } else {
      console.error('❌ Impossible de naviguer: ID hôtel manquant');
    }
  }

  const handleDecouvrirChambres = () => {
    if (hotel?.id) {
      navigate(`/hotels/${hotel.id}/chambres`)
    } else {
      console.error('❌ Impossible de naviguer: ID hôtel manquant');
    }
  }

  const handleNousContacter = () => {
    navigate('/contact')
  }

  const handleClientLogin = () => {
    navigate('/client/login')
  }

  const handleClientRegister = () => {
    navigate('/auth/register')
  }

  const handleReserverChambre = (room) => {
    const searchData = {
      dateArrivee: searchParams.checkIn,
      dateDepart: searchParams.checkOut,
      nombreAdultes: searchParams.adultes,
      nombreEnfants: searchParams.enfants
    };

    localStorage.setItem('searchData', JSON.stringify(searchData));

    navigate(`/booking/${hotel?.id || 9}/${room.id}`, {
      state: {
        hotelId: hotel?.id || 9,
        roomId: room.id,
        room: room,
        searchData
      }
    });
  }

  const renderStars = (rating) => {
    const stars = []
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg
          key={i}
          className={`w-5 h-5 ${i <= rating ? 'text-amber-400' : 'text-gray-300'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      )
    }
    return stars
  }

  const handleImageError = async (event, room) => {
    console.error(`❌ Erreur de chargement de l'image pour la chambre ${room.id}`);
    console.log('🔗 URL qui a échoué:', event.target.src);
    console.log('📋 Données originales de la chambre:', room._original);
    
    try {
      let fallbackImage = chambreService.getDefaultImage();
      
      if (room._original?.image_principale && room._original.image_principale !== event.target.src) {
        fallbackImage = chambreService.cleanImageUrl(room._original.image_principale);
        console.log('🔄 Essai avec image_principale originale:', fallbackImage);
      }
      else if (room._original?.photos && room._original.photos.length > 0) {
        fallbackImage = chambreService.cleanImageUrl(room._original.photos[0].urlPhoto);
        console.log('🔄 Essai avec première photo:', fallbackImage);
      }
      
      if (fallbackImage !== event.target.src) {
        console.log('🔄 Chargement de l\'image alternative:', fallbackImage);
        event.target.src = fallbackImage;
      } else {
        console.log('🔄 Même image, utilisation image par défaut');
        event.target.src = chambreService.getDefaultImage();
      }
    } catch (error) {
      console.log('🔄 Erreur avec image alternative, utilisation image par défaut');
      event.target.src = chambreService.getDefaultImage();
    }
  }

  return (
    <div className="bg-gradient-to-b from-slate-50 to-white text-gray-800 w-full overflow-x-hidden">
      {/* 🏔️ Hero Section Moderne */}
      <section className="relative h-[90vh] bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex flex-col justify-center w-full overflow-hidden">
        {/* Overlay avec pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        
        <div className="relative z-10 px-6 container mx-auto w-full max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-5xl mx-auto text-center w-full"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-block mb-6 px-5 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20"
            >
              <span className="text-amber-300 font-medium text-sm tracking-wide">★★★★★ Hôtel de Luxe</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-2xl break-words leading-tight">
              {hotel?.nom || "Amazone Hotel Tuléar"}
            </h1>
            
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-xl md:text-2xl text-slate-100 mb-10 max-w-3xl mx-auto break-words leading-relaxed font-light"
            >
              Vivez une expérience d'exception dans le plus bel hôtel de Tuléar
            </motion.p>
          </motion.div>

          {/* 🔍 Formulaire de recherche Premium */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.7 }}
            className="max-w-5xl mx-auto mt-10 w-full"
          >
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-10 border border-white/20 w-full">
              <div className="flex items-center justify-center mb-8">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Réservez votre séjour</h3>
                </div>
              </div>
              
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-6 gap-5 w-full">
                {/* Destination */}
                <div className="md:col-span-2 w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <svg className="w-4 h-4 inline-block mr-1.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Destination
                  </label>
                  <input
                    type="text"
                    value={searchParams.destination}
                    readOnly
                    className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-xl bg-gray-50 cursor-not-allowed font-medium text-gray-700 focus:outline-none"
                  />
                </div>

                {/* Date d'arrivée */}
                <div className="md:col-span-2 w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <svg className="w-4 h-4 inline-block mr-1.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Arrivée
                  </label>
                  <input
                    type="date"
                    value={searchParams.checkIn}
                    onChange={(e) => handleInputChange('checkIn', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                {/* Date de départ */}
                <div className="md:col-span-2 w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <svg className="w-4 h-4 inline-block mr-1.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Départ
                  </label>
                  <input
                    type="date"
                    value={searchParams.checkOut}
                    onChange={(e) => handleInputChange('checkOut', e.target.value)}
                    min={searchParams.checkIn}
                    className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                {/* Voyageurs */}
                <div className="md:col-span-3 w-full">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <svg className="w-4 h-4 inline-block mr-1.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    Voyageurs
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={searchParams.adultes}
                      onChange={(e) => handleInputChange('adultes', e.target.value)}
                      min="1"
                      max="10"
                      placeholder="Adultes"
                      className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <input
                      type="number"
                      value={searchParams.enfants}
                      onChange={(e) => handleInputChange('enfants', e.target.value)}
                      min="0"
                      max="10"
                      placeholder="Enfants"
                      className="w-full px-5 py-3.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>

                {/* Bouton de recherche */}
                <div className="md:col-span-3 flex items-end w-full">
                  <button
                    type="submit"
                    disabled={searchLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                  >
                    {searchLoading ? (
                      <div className="flex items-center justify-center">
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Vérification...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        Vérifier la disponibilité
                      </div>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 flex items-center justify-center space-x-6 text-sm">
                <div className="flex items-center text-green-700 bg-green-50 px-4 py-2 rounded-full">
                  <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Meilleur prix garanti</span>
                </div>
                <div className="flex items-center text-blue-700 bg-blue-50 px-4 py-2 rounded-full">
                  <svg className="w-4 h-4 mr-1.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Annulation gratuite</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 🔍 Résultats de recherche Premium */}
      {searchResults.length > 0 && (
        <section className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 py-16 w-full overflow-x-hidden border-y border-emerald-100">
          <div className="container mx-auto px-6 w-full max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 border border-emerald-100 w-full">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
                  <div className="w-full">
                    <div className="flex items-center mb-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-gray-900 break-words">
                          Chambres disponibles
                        </h2>
                        <p className="text-gray-600 mt-1 break-words">
                          {searchResults.length} option{searchResults.length > 1 ? 's' : ''} pour vos dates
                        </p>
                      </div>
                    </div>
                  </div>
                  {availabilityChecked && (
                    <div className="flex items-center bg-emerald-100 text-emerald-800 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shadow-sm">
                      <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Disponibilité en temps réel
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                  {searchResults.slice(0, 3).map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group bg-white border-2 border-emerald-200 rounded-2xl overflow-hidden hover:shadow-2xl hover:border-emerald-400 transition-all duration-300 w-full"
                    >
                      <div className="relative w-full overflow-hidden">
                        <div className="h-48 overflow-hidden w-full">
                          <img
                            src={room.image_principale || room.image}
                            alt={room.type_chambre}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              e.target.src = chambreService.getDefaultImage()
                            }}
                          />
                        </div>
                        <div className="absolute top-3 right-3 bg-emerald-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center">
                          <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Disponible
                        </div>
                      </div>
                      <div className="p-5 w-full">
                        <h3 className="font-bold text-xl text-gray-900 mb-2 break-words">
                          {chambreService.getRoomTypeLabel(room.type_chambre)}
                        </h3>
                        <div className="flex items-center text-gray-600 text-sm mb-3">
                          <svg className="w-4 h-4 mr-1.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                          <span className="font-medium">{room.capacite} personne{room.capacite > 1 ? 's' : ''}</span>
                          <span className="mx-2">•</span>
                          <span className="font-bold text-blue-700">{room.prix_base?.toLocaleString()} Ar/nuit</span>
                        </div>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2 break-words">
                          {room.description}
                        </p>
                        <button
                          onClick={() => handleReserverChambre(room)}
                          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                        >
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Réserver maintenant
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                {searchResults.length > 3 && (
                  <div className="text-center mt-8">
                    <button
                      onClick={() => navigate('/search', { 
                        state: { 
                          searchParams: {
                            ...searchParams,
                            guests: searchParams.adultes + searchParams.enfants
                          },
                          hotelId: hotel?.id
                        }
                      })}
                      className="inline-flex items-center text-blue-700 hover:text-blue-900 font-bold text-lg break-words group"
                    >
                      Voir toutes les {searchResults.length} chambres disponibles
                      <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Message aucune chambre disponible - Style moderne */}
      {availabilityChecked && searchResults.length === 0 && (
        <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 py-16 w-full overflow-x-hidden">
          <div className="container mx-auto px-6 w-full max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto text-center w-full"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-10 border border-amber-200 w-full">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-1.964-1.333-2.732 0L4.082 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3 break-words">
                  Complet pour ces dates
                </h3>
                <p className="text-gray-600 mb-6 text-lg break-words leading-relaxed">
                  Toutes nos chambres sont réservées pour les dates sélectionnées.
                  Essayez d'autres dates ou contactez-nous pour plus d'options.
                </p>
                <button
                  onClick={() => {
                    setSearchParams(prev => ({
                      ...prev,
                      checkIn: '',
                      checkOut: ''
                    }))
                    setSearchResults([])
                    setAvailabilityChecked(false)
                  }}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3.5 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  Modifier les dates
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* 🏨 Présentation de l'hôtel - Design Premium */}
      <section className="container mx-auto px-6 py-20 w-full max-w-7xl overflow-x-hidden">
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner /></div>
        ) : (
          <>
            <div className="text-center mb-16 w-full">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-block mb-4 px-5 py-2 bg-blue-100 text-blue-700 rounded-full font-semibold text-sm"
              >
                À PROPOS DE NOUS
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 break-words"
              >
                Bienvenue à {hotel.nom}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-xl text-gray-600 max-w-3xl mx-auto break-words leading-relaxed"
              >
                {hotel.description}
              </motion.p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center w-full">
              {/* Image de l'hôtel */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="relative w-full"
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl opacity-20 blur-2xl"></div>
                <img
                  src={hotel.photos?.[0]?.url || "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80"}
                  alt={hotel.nom}
                  className="relative rounded-3xl shadow-2xl w-full h-[500px] object-cover border-4 border-white"
                />
                <div className="absolute -bottom-8 -right-8 bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-8 rounded-3xl shadow-2xl">
                  <div className="flex items-center space-x-1 mb-2">
                    {renderStars(hotel.note || 4)}
                  </div>
                  <div className="text-lg font-bold">Hôtel {hotel.note || 4} étoiles</div>
                  <div className="text-sm mt-2 opacity-90">+{hotel.avis_count || 156} avis clients</div>
                </div>
              </motion.div>

              {/* Description et services */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="space-y-8 w-full"
              >
                <div className="space-y-4">
                  <h3 className="text-3xl font-bold text-gray-900 break-words">Un séjour d'exception vous attend</h3>
                  
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-600 p-6 rounded-r-2xl w-full">
                    <div className="flex items-start space-x-4 w-full">
                      <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-blue-900 text-lg">Notre adresse</p>
                        <p className="text-blue-800 break-words mt-1">{hotel.adresse}</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 text-lg leading-relaxed break-words">
                    Situé sur le Boulevard Lyautey au cœur de Tuléar, l'{hotel.nom} vous propose des chambres élégantes, 
                    un service personnalisé et toutes les commodités pour un séjour mémorable dans le sud de Madagascar.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-5 mt-8 w-full">
                  {[
                    { icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6", text: "Chambres Premium" },
                    { icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z", text: "Réservation 24/7" },
                    { icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z", text: "Paiement sécurisé" },
                    { icon: "M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0", text: "WiFi Haut Débit" }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center space-x-3 bg-white p-4 rounded-2xl shadow-md hover:shadow-lg transition-shadow">
                      <div className="bg-gradient-to-br from-blue-100 to-indigo-100 p-3 rounded-xl flex-shrink-0">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                        </svg>
                      </div>
                      <span className="font-semibold text-gray-800 break-words text-sm">{item.text}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-10 w-full">
                  <button
                    onClick={handleDecouvrirChambres}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 w-full sm:w-auto"
                  >
                    Découvrir nos chambres
                  </button>
                  <button
                    onClick={handleNousContacter}
                    className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 w-full sm:w-auto"
                  >
                    Nous contacter
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </section>

      {/* 🛏️ Chambres en vedette - Design Moderne */}
      <section className="bg-gradient-to-b from-slate-50 to-white py-20 w-full overflow-x-hidden border-y border-slate-200">
        <div className="container mx-auto px-6 w-full max-w-7xl">
          <div className="text-center mb-14 w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-block mb-4 px-5 py-2 bg-indigo-100 text-indigo-700 rounded-full font-semibold text-sm"
            >
              NOS HÉBERGEMENTS
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl font-bold text-gray-900 mb-4 break-words"
            >
              Nos Chambres d'Exception
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-600 break-words"
            >
              Des espaces élégants conçus pour votre bien-être
            </motion.p>
          </div>

          {roomsLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                {featuredRooms.map((room, index) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.15 }}
                    className="group bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 w-full border border-slate-200"
                  >
                    <div className="relative h-64 overflow-hidden w-full">
                      <img
                        src={room.image}
                        alt={room.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => handleImageError(e, room)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                        <span className="text-blue-700 font-bold">{room.price.toLocaleString()} Ar</span>
                      </div>
                    </div>
                    <div className="p-7 w-full">
                      <h3 className="text-2xl font-bold text-gray-900 mb-3 break-words group-hover:text-blue-600 transition-colors">{room.name}</h3>
                      <p className="text-gray-600 mb-5 break-words line-clamp-2">{room.description}</p>
                      <div className="flex items-center justify-between mb-5 pb-5 border-b border-slate-200 w-full">
                        <div className="flex items-center space-x-2">
                          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                          </svg>
                          <span className="text-sm font-semibold text-gray-700 break-words">{room.capacity} personne{room.capacity > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleVoirDetails(room.id)}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-center py-3.5 rounded-xl font-bold transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                      >
                        Voir les détails
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="text-center mt-12">
                <button
                  onClick={handleVoirToutesChambres}
                  className="inline-flex items-center border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-10 py-4 rounded-xl font-bold transition-all duration-300 shadow-md hover:shadow-lg w-full sm:w-auto"
                >
                  Voir toutes les chambres
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ⭐ Section Avis Clients - Design Premium avec Scroll */}
      <section className="bg-gradient-to-br from-indigo-50 via-blue-50 to-slate-50 py-20 w-full overflow-x-hidden">
        <div className="container mx-auto px-6 w-full max-w-7xl">
          <div className="text-center mb-14 w-full">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-block mb-4 px-5 py-2 bg-amber-100 text-amber-700 rounded-full font-semibold text-sm"
            >
              TÉMOIGNAGES
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl font-bold text-gray-900 mb-4 break-words"
            >
              L'avis de nos clients
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-600 break-words"
            >
              Découvrez les expériences authentiques de nos visiteurs
            </motion.p>
          </div>

          {isAuthenticated && (
            <div className="text-center mb-10">
              <button
                onClick={() => setShowAvisForm(!showAvisForm)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 w-full sm:w-auto"
              >
                {showAvisForm ? 'Annuler' : '✍️ Partager mon expérience'}
              </button>
            </div>
          )}

          {avisError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border-l-4 border-red-500 rounded-r-2xl p-5 mb-6 max-w-3xl mx-auto w-full shadow-md"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-red-800 font-medium break-words">{avisError}</p>
              </div>
            </motion.div>
          )}

          {avisSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border-l-4 border-green-500 rounded-r-2xl p-5 mb-6 max-w-3xl mx-auto w-full shadow-md"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-green-800 font-medium break-words">{avisSuccess}</p>
              </div>
            </motion.div>
          )}

          {showAvisForm && isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl shadow-2xl p-10 mb-14 max-w-3xl mx-auto w-full border border-blue-100"
            >
              <div className="flex items-center justify-center mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mr-4">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 break-words">
                  Votre avis compte
                </h3>
              </div>
              <form onSubmit={handleAddAvis} className="w-full">
                <div className="mb-8 w-full">
                  <label className="block text-base font-bold text-gray-800 mb-4 text-center">
                    Notez votre expérience
                  </label>
                  <div className="flex items-center space-x-2 justify-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewAvis(prev => ({ ...prev, note: star }))}
                        className="focus:outline-none transition-transform hover:scale-110"
                      >
                        <svg
                          className={`w-10 h-10 ${star <= newAvis.note ? 'text-amber-400' : 'text-gray-300'} hover:text-amber-500 transition-colors duration-200`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-8 w-full">
                  <label htmlFor="commentaire" className="block text-base font-bold text-gray-800 mb-3">
                    Votre commentaire *
                  </label>
                  <textarea
                    id="commentaire"
                    value={newAvis.commentaire}
                    onChange={(e) => setNewAvis(prev => ({ ...prev, commentaire: e.target.value }))}
                    rows={5}
                    className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                    placeholder="Racontez-nous votre séjour, ce qui vous a plu..."
                    required
                  />
                </div>

                <div className="text-center w-full">
                  <button
                    type="submit"
                    disabled={submittingAvis || !newAvis.commentaire.trim()}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-4 rounded-xl font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105 w-full sm:w-auto"
                  >
                    {submittingAvis ? (
                      <div className="flex items-center justify-center">
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Publication en cours...</span>
                      </div>
                    ) : (
                      '✨ Publier mon avis'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {avisLoading ? (
            <div className="flex justify-center py-20">
              <LoadingSpinner />
            </div>
          ) : avis.length > 0 ? (
            <div className="relative w-full">
              <div 
                className="flex overflow-x-auto pb-8 gap-6 w-full snap-x snap-mandatory"
                style={{ 
                  scrollbarWidth: 'thin',
                  scrollbarColor: '#93c5fd #dbeafe'
                }}
              >
                {avis.map((avisItem, index) => (
                  <motion.div
                    key={avisItem.id}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex-shrink-0 w-80 sm:w-96 bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-200 snap-center"
                  >
                    <div className="flex items-center mb-6">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0 shadow-md">
                        <span className="text-white font-bold text-xl">
                          {avisItem.client?.prenom?.[0] || 'C'}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-lg text-gray-900 truncate">
                          {avisItem.client?.prenom} {avisItem.client?.nom}
                        </h4>
                        <p className="text-sm text-gray-500 break-words">
                          {avisService.formatDate(avisItem.dateAvis)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center mb-5 bg-amber-50 p-3 rounded-xl">
                      <div className="flex space-x-1">
                        {avisService.renderStars(avisItem.note)}
                      </div>
                      <span className="ml-3 text-amber-700 font-bold text-sm">{avisItem.note}/5</span>
                    </div>

                    <p className="text-gray-700 leading-relaxed break-words line-clamp-5 text-base">
                      "{avisItem.commentaire}"
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center mt-6 space-x-2">
                {avis.slice(0, Math.min(5, Math.ceil(avis.length / 3))).map((_, index) => (
                  <div
                    key={index}
                    className="w-2 h-2 bg-blue-400 rounded-full"
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 w-full">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-3 break-words">
                Aucun avis pour le moment
              </h3>
              <p className="text-gray-600 text-lg break-words">
                Soyez le premier à partager votre expérience !
              </p>
            </div>
          )}

          {!isAuthenticated && (
            <div className="text-center mt-12 w-full">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl p-10 max-w-3xl mx-auto w-full border border-blue-200 shadow-xl">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3 break-words">
                  Vous avez séjourné chez nous ?
                </h3>
                <p className="text-gray-700 mb-6 text-lg break-words">
                  Connectez-vous pour partager votre expérience et aider d'autres voyageurs.
                </p>
                <button
                  onClick={handleClientLogin}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-4 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 w-full sm:w-auto"
                >
                  Se connecter
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 💡 Nos Avantages - Design Premium */}
      <section className="bg-white py-20 w-full overflow-x-hidden">
        <div className="container mx-auto px-6 w-full max-w-7xl">
          <div className="text-center mb-14">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-block mb-4 px-5 py-2 bg-green-100 text-green-700 rounded-full font-semibold text-sm"
            >
              NOS AVANTAGES
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl font-bold text-gray-900 mb-4 break-words"
            >
              Pourquoi choisir {hotel?.nom} ?
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-600 break-words"
            >
              L'excellence au service de votre confort
            </motion.p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
            {[
              {
                icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
                title: "Réservation sécurisée",
                desc: "Paiement 100% sécurisé avec confirmation immédiate et protection de vos données.",
                color: "from-green-500 to-emerald-600"
              },
              {
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                title: "Service personnalisé",
                desc: "Notre équipe dévouée est disponible 24h/24 pour répondre à tous vos besoins.",
                color: "from-blue-500 to-indigo-600"
              },
              {
                icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
                title: "Meilleur prix garanti",
                desc: "Trouvez moins cher ailleurs ? Nous ajustons notre prix et vous offrons 10% de réduction.",
                color: "from-amber-500 to-orange-600"
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
                whileHover={{ y: -10 }}
                className="group bg-gradient-to-br from-white to-slate-50 p-10 rounded-3xl shadow-xl hover:shadow-2xl text-center w-full border border-slate-200 transition-all duration-300"
              >
                <div className={`bg-gradient-to-br ${item.color} w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900 break-words">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed break-words text-lg">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ✉️ CTA Final - Design Ultra Premium */}
      <section className="relative py-24 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-center text-white w-full overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjAzIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 container mx-auto px-6 w-full max-w-5xl"
        >
          <div className="inline-block mb-6 px-6 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
            <span className="text-amber-300 font-bold text-sm tracking-wide">⭐ OFFRE SPÉCIALE ⭐</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl font-bold mb-6 break-words leading-tight">
            Vivez l'expérience {hotel?.nom}
          </h2>
          <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto break-words leading-relaxed text-slate-100">
            Rejoignez nos nombreux clients satisfaits et découvrez pourquoi nous sommes le choix préféré à Tuléar.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-5 w-full">
            {!isAuthenticated ? (
              <>
                <button
                  onClick={handleClientRegister}
                  className="group px-10 py-5 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-all duration-300 shadow-2xl hover:shadow-white/20 transform hover:scale-105 w-full sm:w-auto"
                >
                  <span className="flex items-center justify-center">
                    Créer un compte
                    <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </button>
                <button
                  onClick={handleClientLogin}
                  className="group px-10 py-5 border-2 border-white text-white font-bold rounded-xl hover:bg-white hover:text-blue-700 transition-all duration-300 shadow-2xl transform hover:scale-105 w-full sm:w-auto"
                >
                  Se connecter
                </button>
              </>
            ) : (
              <button
                onClick={handleReserver}
                className="group px-10 py-5 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-all duration-300 shadow-2xl hover:shadow-white/20 transform hover:scale-105 w-full sm:w-auto"
              >
                <span className="flex items-center justify-center">
                  Réserver maintenant
                  <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </button>
            )}
            <button
              onClick={handleNousContacter}
              className="px-10 py-5 border-2 border-white text-white font-bold rounded-xl hover:bg-white hover:text-blue-700 transition-all duration-300 shadow-2xl transform hover:scale-105 w-full sm:w-auto"
            >
              Nous contacter
            </button>
          </div>
          
          <div className="flex items-center justify-center space-x-8 mt-12 text-sm text-slate-300">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Annulation gratuite</span>
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Paiement sécurisé</span>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}