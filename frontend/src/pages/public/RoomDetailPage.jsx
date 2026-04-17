// src/pages/public/RoomDetailPage.jsx
import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import chambreService from '../../services/chambreService'
import LoadingSpinner from '../../components/common/LoadingSpinner'

// Icônes SVG personnalisées
const StarIcon = ({ filled = true }) => (
  <svg className="w-5 h-5" fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} viewBox="0 0 20 20">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
)

const UsersIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
)

const ExpandIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
  </svg>
)

const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
)

const ChevronLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
)

const ImageIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const AlertIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
  </svg>
)

const MailIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)

const ShieldCheckIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
)

const BedIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h18M3 6h18M3 18h18" />
  </svg>
)

const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

export default function RoomDetailPage() {
  const { hotelId, roomId } = useParams()
  const navigate = useNavigate()
  const [selectedImage, setSelectedImage] = useState(0)
  const [room, setRoom] = useState(null)
  const [allPhotos, setAllPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchData, setSearchData] = useState(null)

  // Récupérer les données de recherche au chargement de la page
  useEffect(() => {
    const savedSearchData = localStorage.getItem('searchData')
    if (savedSearchData) {
      try {
        const parsedData = JSON.parse(savedSearchData)
        setSearchData(parsedData)
        console.log('📊 Données de recherche récupérées:', parsedData)
      } catch (err) {
        console.error('❌ Erreur parsing searchData:', err)
      }
    }
  }, [])

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true)
        setError(null)
        
        console.log('🔄 Chargement de la chambre:', { hotelId, roomId })
        
        console.log('📡 Tentative directe: Via getPublicRoomById')
        
        try {
          const roomData = await chambreService.getPublicRoomById(hotelId, roomId)
          if (roomData) {
            console.log('✅ Chambre trouvée via getPublicRoomById:', roomData)
            
            const photos = await chambreService.getPublicRoomPhotos(hotelId, roomId)
            console.log('📸 Toutes les photos récupérées:', photos)
            
            setAllPhotos(photos)
            processRoomData(roomData, photos)
          } else {
            throw new Error('Chambre non trouvée')
          }
        } catch (err) {
          console.error('❌ Erreur getPublicRoomById:', err)
          throw new Error('Impossible de charger la chambre')
        }
        
      } catch (err) {
        console.error('❌ Erreur finale lors du chargement de la chambre:', err)
        setError('Erreur lors du chargement de la chambre.')
        setRoom(getFallbackRoom(roomId))
        setAllPhotos(getFallbackPhotos())
      } finally {
        setLoading(false)
      }
    }

    const processRoomData = (roomData, photos = []) => {
      console.log('🔄 Traitement des données de la chambre:', roomData)
      console.log('📸 Photos disponibles:', photos)
      
      let roomImages = []
      
      if (photos.length > 0) {
        roomImages = photos.map(photo => photo.displayUrl || photo.fullUrl || photo.urlPhoto)
        console.log('🖼️ Galerie créée à partir des photos:', roomImages)
      }
      else if (roomData.image_principale) {
        const mainImage = chambreService.cleanImageUrl(roomData.image_principale)
        console.log('🖼️ Image principale trouvée:', mainImage)
        roomImages.push(mainImage)
      }
      else if (roomData.images && Array.isArray(roomData.images)) {
        roomData.images.forEach(image => {
          const cleanUrl = chambreService.cleanImageUrl(image.url || image.urlPhoto)
          if (cleanUrl && !roomImages.includes(cleanUrl)) {
            roomImages.push(cleanUrl)
          }
        })
      }
      else if (roomData.photos && Array.isArray(roomData.photos)) {
        roomData.photos.forEach(photo => {
          const cleanUrl = chambreService.cleanImageUrl(photo.urlPhoto || photo.url)
          if (cleanUrl && !roomImages.includes(cleanUrl)) {
            roomImages.push(cleanUrl)
          }
        })
      }
      
      if (roomImages.length === 0) {
        console.log('⚠️ Aucune image trouvée, utilisation des images par défaut')
        roomImages = [
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80"
        ]
      }

      console.log('🎯 Images finales pour la galerie:', roomImages)

      const imagePrincipale = roomImages[0] || chambreService.getDefaultImage()

      const transformedRoom = {
        id: roomData.id || roomData.id_chambre,
        name: chambreService.getRoomTypeLabel(roomData.type_chambre) || roomData.type_chambre || 'Chambre',
        description: roomData.description || `Chambre ${roomData.type_chambre || ''} confortable`,
        longDescription: roomData.longDescription || roomData.description || `Notre chambre ${roomData.type_chambre || ''} vous offre une expérience de séjour exceptionnelle avec tout le confort moderne nécessaire. Profitez d'un espace élégant et bien équipé pour un séjour mémorable.`,
        price: parseFloat(roomData.prix_base || roomData.prixBase || 45000),
        prix_base: parseFloat(roomData.prix_base || roomData.prixBase || 45000),
        images: roomImages,
        image_principale: imagePrincipale,
        capacity: parseInt(roomData.capacite || 2),
        size: `${20 + (parseInt(roomData.capacite || 2) * 5)} m²`,
        features: roomData.equipements || [
          "WiFi gratuit haute vitesse",
          "Climatisation individuelle",
          "Salle de bain privée",
          "TV écran plat",
          "Coffre-fort électronique",
          "Minibar"
        ],
        bedType: (parseInt(roomData.capacite || 2) <= 2) 
          ? "1 lit king-size (180x200cm)" 
          : "2 lits doubles (140x200cm)",
        amenities: ["Serviettes de bain", "Produits de toilette", "Sèche-cheveux"],
        originalData: roomData,
        allPhotos: photos
      }
      
      console.log('✅ Chambre transformée:', transformedRoom)
      setRoom(transformedRoom)
    }

    if (hotelId && roomId) {
      fetchRoom()
    }
  }, [hotelId, roomId])

  const getFallbackRoom = (roomId) => {
    console.log('🔄 Utilisation des données de fallback pour roomId:', roomId)
    return {
      id: parseInt(roomId),
      name: "Chambre Deluxe",
      description: "Chambre spacieuse avec vue mer, petit déjeuner inclus et service en chambre.",
      longDescription: "Notre chambre Deluxe vous offre une expérience de séjour exceptionnelle avec une vue imprenable. Équipée d'un lit king-size confortable, d'un espace de travail ergonomique et d'une salle de bain moderne avec douche à effet pluie.",
      price: 69000,
      prix_base: 69000,
      images: [
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80"
      ],
      capacity: 2,
      size: "35 m²",
      features: [
        "WiFi gratuit haute vitesse",
        "Climatisation individuelle",
        "Vue mer panoramique",
        "Petit-déjeuner buffet inclus",
        "Room service 24h/24",
        "TV écran plat 42\"",
        "Coffre-fort électronique",
        "Minibar",
        "Thé/Café à disposition",
        "Sèche-cheveux"
      ],
      bedType: "1 lit king-size (180x200cm)",
      amenities: ["Serviettes de bain", "Produits de toilette", "Peignoir et chaussons", "Planche et fer à repasser"]
    }
  }

  const getFallbackPhotos = () => {
    return [
      {
        id: 1,
        urlPhoto: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
        legende: "Vue principale de la chambre",
        estPrincipale: true
      },
      {
        id: 2,
        urlPhoto: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80",
        legende: "Salle de bain moderne",
        estPrincipale: false
      },
      {
        id: 3,
        urlPhoto: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80",
        legende: "Espace détente",
        estPrincipale: false
      }
    ]
  }

  const handleReserver = () => {
    const savedSearchData = JSON.parse(localStorage.getItem('searchData')) || {
      dateArrivee: '',
      dateDepart: '',
      nombreAdultes: room?.capacity || 2,
      nombreEnfants: 0
    };

    if (!room?.id) {
      console.error('❌ Erreur: Chambre non trouvée pour la réservation');
      alert('Erreur: Chambre non trouvable');
      return;
    }

    const roomWithPriceBase = {
      ...room,
      prix_base: room.prix_base || room.price
    };

    console.log('📤 Navigation vers booking avec:', {
      hotelId: hotelId,
      roomId: room.id,
      room: roomWithPriceBase,
      searchData: savedSearchData
    });

    navigate(`/booking/${hotelId}/${room.id}`, {
      state: {
        hotelId: hotelId,
        roomId: room.id,
        room: roomWithPriceBase,
        searchData: savedSearchData
      }
    });
  }

  const handleImageError = (event, imageIndex, imageUrl) => {
    console.error(`❌ Erreur de chargement de l'image ${imageIndex}:`, imageUrl)
    event.target.src = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80'
  }

  const getImageCaption = (imageIndex) => {
    if (room?.allPhotos && room.allPhotos[imageIndex]) {
      return room.allPhotos[imageIndex].legende || `Vue ${imageIndex + 1}`
    }
    return `Vue ${imageIndex + 1} de la chambre`
  }

  const calculateTotalPrice = () => {
    if (!searchData?.dateArrivee || !searchData?.dateDepart || !room) {
      return room?.price || 0;
    }

    try {
      const arrivee = new Date(searchData.dateArrivee);
      const depart = new Date(searchData.dateDepart);
      const nights = Math.ceil((depart - arrivee) / (1000 * 60 * 60 * 24));
      
      if (isNaN(nights) || nights <= 0) {
        return room.price;
      }
      
      return (room.prix_base || room.price) * nights;
    } catch (error) {
      console.error('Erreur calcul prix total:', error);
      return room.price;
    }
  };

  const calculateNights = () => {
    if (!searchData?.dateArrivee || !searchData?.dateDepart) {
      return 1;
    }

    try {
      const arrivee = new Date(searchData.dateArrivee);
      const depart = new Date(searchData.dateDepart);
      const nights = Math.ceil((depart - arrivee) / (1000 * 60 * 60 * 24));
      return isNaN(nights) || nights <= 0 ? 1 : nights;
    } catch (error) {
      console.error('Erreur calcul nuits:', error);
      return 1;
    }
  };

  const totalPrice = calculateTotalPrice();
  const nights = calculateNights();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
        <div className="container mx-auto px-6">
          <div className="flex justify-center items-center py-20">
            <LoadingSpinner />
          </div>
        </div>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="bg-white border-2 border-red-200 rounded-2xl p-8 max-w-md mx-auto shadow-xl">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertIcon />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Chambre non trouvée</h2>
            <p className="text-gray-600 mb-6">La chambre que vous recherchez n'existe pas ou n'est plus disponible.</p>
            <Link 
              to={`/hotels/${hotelId}/chambres`} 
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200"
            >
              <ChevronLeftIcon />
              Retour à la liste des chambres
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4 lg:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Fil d'Ariane moderne */}
          <nav className="flex items-center space-x-2 text-sm mb-6 bg-white rounded-lg px-4 py-3 shadow-sm">
            <Link to="/" className="text-gray-500 hover:text-blue-600 transition-colors">Accueil</Link>
            <span className="text-gray-400">›</span>
            <Link to="/hotels" className="text-gray-500 hover:text-blue-600 transition-colors">Hôtels</Link>
            <span className="text-gray-400">›</span>
            <Link to={`/hotels/${hotelId}/chambres`} className="text-gray-500 hover:text-blue-600 transition-colors">Chambres</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-800 font-medium">{room.name}</span>
          </nav>

          {error && (
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border-l-4 border-yellow-500 rounded-xl p-4 mb-6 shadow-sm">
              <div className="flex items-center">
                <div className="text-yellow-600 mr-3">
                  <AlertIcon />
                </div>
                <p className="text-yellow-800 text-sm font-medium">{error} (Affichage des données d'exemple)</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Section Galerie - 2/3 */}
            <div className="lg:col-span-2">
              {/* Image principale avec overlay moderne */}
              <div className="relative rounded-3xl overflow-hidden mb-4 shadow-2xl group">
                <img
                  src={room.images[selectedImage]}
                  alt={getImageCaption(selectedImage)}
                  className="w-full h-[500px] object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => handleImageError(e, selectedImage, room.images[selectedImage])}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <p className="text-lg font-semibold drop-shadow-lg">{getImageCaption(selectedImage)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <ImageIcon />
                    <span className="text-sm">{selectedImage + 1} / {room.images.length}</span>
                  </div>
                </div>
              </div>
              
              {/* Miniatures modernisées */}
              {room.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {room.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative rounded-xl overflow-hidden transition-all duration-300 ${
                        selectedImage === index 
                          ? 'ring-4 ring-blue-600 shadow-xl scale-105' 
                          : 'ring-2 ring-transparent hover:ring-blue-400 hover:shadow-lg hover:scale-102'
                      }`}
                    >
                      <img
                        src={image}
                        alt={getImageCaption(index)}
                        className="w-full h-24 object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=200&q=80'
                        }}
                      />
                      {selectedImage === index && (
                        <div className="absolute inset-0 bg-blue-600/20"></div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* Badge photos */}
              <div className="mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-full shadow-lg">
                <ImageIcon />
                <span className="text-sm font-semibold">{room.images.length} photo{room.images.length > 1 ? 's' : ''} disponible{room.images.length > 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Section Informations - 1/3 */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-2xl p-6 sticky top-6">
                {/* En-tête */}
                <div className="mb-6">
                  <h1 className="text-2xl font-bold text-gray-900 mb-3">{room.name}</h1>
                  
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1 text-yellow-500">
                      <StarIcon />
                      <span className="text-sm font-semibold text-gray-700">4.8/5</span>
                    </div>
                    <span className="text-sm text-gray-500">(124 avis)</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-3 text-sm">
                    <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg">
                      <UsersIcon />
                      <span className="font-medium">{room.capacity} pers.</span>
                    </div>
                    <div className="flex items-center gap-2 bg-purple-50 text-purple-700 px-3 py-2 rounded-lg">
                      <ExpandIcon />
                      <span className="font-medium">{room.size}</span>
                    </div>
                  </div>
                </div>

                {/* Prix */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 mb-6 border-2 border-blue-100">
                  <div className="text-center mb-4">
                    <div className="text-3xl font-bold text-blue-600 mb-1">
                      {room.price.toLocaleString()} Ar
                    </div>
                    <div className="text-sm text-gray-600">par nuit, taxes incluses</div>
                  </div>
                  
                  {searchData?.dateArrivee && searchData?.dateDepart && nights > 1 && (
                    <div className="border-t border-blue-200 pt-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Séjour de {nights} nuit{nights > 1 ? 's' : ''}</span>
                        <span className="text-sm font-semibold text-gray-800">{nights} × {room.price.toLocaleString()} Ar</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-base font-bold text-gray-900">Prix total</span>
                        <span className="text-xl font-bold text-blue-600">{totalPrice.toLocaleString()} Ar</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Annulation gratuite */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500 p-4 rounded-lg mb-6">
                  <div className="flex items-start gap-3">
                    <div className="text-green-600 flex-shrink-0">
                      <ShieldCheckIcon />
                    </div>
                    <div>
                      <p className="font-bold text-green-800 mb-1">Annulation gratuite</p>
                      <p className="text-green-700 text-sm">Annulez sans frais jusqu'à 24h avant l'arrivée</p>
                    </div>
                  </div>
                </div>

                {/* Bouton réservation */}
                <button
                  onClick={handleReserver}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl mb-4"
                >
                  Réserver maintenant
                </button>

                {/* Avantages inclus */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="text-green-500"><CheckIcon /></div>
                    <span>Petit-déjeuner inclus</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="text-green-500"><CheckIcon /></div>
                    <span>WiFi gratuit</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="text-green-500"><CheckIcon /></div>
                    <span>Parking gratuit</span>
                  </div>
                </div>

                {/* Contact */}
                <div className="text-center pt-4 border-t border-gray-200">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm transition-colors"
                  >
                    <MailIcon />
                    Questions ? Contactez-nous
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Section Description détaillée */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Colonne principale - 2/3 */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <EyeIcon />
                  </div>
                  À propos de cette chambre
                </h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                  {room.longDescription} Cette chambre spacieuse de {room.size} est meublée avec élégance 
                  et dispose de tout le confort moderne pour rendre votre séjour inoubliable.
                </p>
                
                {/* Informations pratiques en grille */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
                    <div className="flex items-center gap-2 text-blue-700 mb-1">
                      <BedIcon />
                      <span className="font-semibold text-sm">Type de lit</span>
                    </div>
                    <p className="text-gray-800 font-medium">{room.bedType}</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-100">
                    <div className="flex items-center gap-2 text-purple-700 mb-1">
                      <ExpandIcon />
                      <span className="font-semibold text-sm">Surface</span>
                    </div>
                    <p className="text-gray-800 font-medium">{room.size}</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                    <div className="flex items-center gap-2 text-green-700 mb-1">
                      <UsersIcon />
                      <span className="font-semibold text-sm">Capacité</span>
                    </div>
                    <p className="text-gray-800 font-medium">{room.capacity} personnes max</p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-4 rounded-xl border border-amber-100">
                    <div className="flex items-center gap-2 text-amber-700 mb-1">
                      <EyeIcon />
                      <span className="font-semibold text-sm">Vue</span>
                    </div>
                    <p className="text-gray-800 font-medium">Jardin ou mer</p>
                  </div>
                </div>
              </div>

              {/* Équipements */}
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckIcon />
                  </div>
                  Équipements & Services
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {room.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-blue-50 p-3 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <div className="text-green-600">
                          <CheckIcon />
                        </div>
                      </div>
                      <span className="text-gray-800 font-medium text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Colonne latérale - 1/3 */}
            <div className="lg:col-span-1">
              {/* Card récapitulatif sticky */}
              <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 pb-3 border-b-2 border-gray-100">
                  Récapitulatif
                </h3>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 text-sm">Prix par nuit</span>
                    <span className="font-bold text-gray-900">{room.price.toLocaleString()} Ar</span>
                  </div>
                  
                  {searchData?.dateArrivee && searchData?.dateDepart && nights > 1 && (
                    <>
                      <div className="flex justify-between items-center py-2 bg-blue-50 px-3 rounded-lg">
                        <span className="text-gray-600 text-sm">{nights} nuit{nights > 1 ? 's' : ''}</span>
                        <span className="font-semibold text-gray-800">{nights} × {room.price.toLocaleString()}</span>
                      </div>
                      <div className="border-t border-gray-200 pt-2"></div>
                    </>
                  )}
                  
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 text-sm">Taxes et frais</span>
                    <span className="font-semibold text-green-600">Inclus</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 text-sm">Petit-déjeuner</span>
                    <span className="font-semibold text-green-600">Inclus</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg">
                      {searchData?.dateArrivee && searchData?.dateDepart && nights > 1 ? `Total séjour` : 'Total'}
                    </span>
                    <span className="font-bold text-2xl">{totalPrice.toLocaleString()} Ar</span>
                  </div>
                  <p className="text-blue-100 text-xs mt-1 text-center">
                    {searchData?.dateArrivee && searchData?.dateDepart ? `Pour ${nights} nuit${nights > 1 ? 's' : ''}` : 'Prix par nuit'}
                  </p>
                </div>

                <button
                  onClick={handleReserver}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl mb-4"
                >
                  Réserver cette chambre
                </button>

                {/* Garanties */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-2 text-gray-700">
                    <div className="text-green-500 mt-0.5"><CheckIcon /></div>
                    <span>Confirmation instantanée</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-700">
                    <div className="text-green-500 mt-0.5"><CheckIcon /></div>
                    <span>Paiement sécurisé</span>
                  </div>
                  <div className="flex items-start gap-2 text-gray-700">
                    <div className="text-green-500 mt-0.5"><CheckIcon /></div>
                    <span>Annulation flexible</span>
                  </div>
                </div>
              </div>

              {/* Card retour */}
              <div className="mt-6 text-center">
                <Link
                  to={`/hotels/${hotelId}/chambres`}
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors bg-white px-6 py-3 rounded-xl shadow-md hover:shadow-lg"
                >
                  <ChevronLeftIcon />
                  Voir d'autres chambres
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}