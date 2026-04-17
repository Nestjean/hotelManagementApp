// src/pages/public/HotelPage.jsx
import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import publicHotelService from '../../services/publicHotelService'

export default function HotelPage() {
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)

  // ID de l'hôtel à charger
  const hotelId = 9

  useEffect(() => {
    loadHotelData()
  }, [])

  const loadHotelData = async () => {
    try {
      console.log('🔄 Chargement des données de l\'hôtel depuis la base de données...')
      
      const hotelData = await publicHotelService.getHotelById(hotelId)
      
      if (hotelData) {
        console.log('✅ Données de l\'hôtel chargées:', hotelData)
        setHotel(hotelData)
      } else {
        // Fallback vers les données statiques en cas d'erreur
        const staticHotels = publicHotelService.getStaticHotelData()
        const staticHotel = staticHotels.find(h => h.id === hotelId) || staticHotels[0]
        if (staticHotel) {
          console.log('🔄 Utilisation des données statiques de fallback')
          setHotel(staticHotel)
        }
      }
    } catch (err) {
      console.error('❌ Erreur lors du chargement de l\'hôtel:', err)
      // Fallback vers les données statiques en cas d'erreur
      const staticHotels = publicHotelService.getStaticHotelData()
      const staticHotel = staticHotels.find(h => h.id === hotelId) || staticHotels[0]
      if (staticHotel) {
        console.log('🔄 Utilisation des données statiques suite à une erreur')
        setHotel(staticHotel)
      }
    }
  }

  // Fonction pour gérer le clic sur "Voir nos chambres"
  const handleVoirChambres = () => {
    if (!hotel) return
    
    console.log('🔍 Navigation vers chambres de l\'hôtel:', hotel.id)
    navigate(`/hotels/${hotel.id}/chambres`, {
      state: {
        searchParams: {
          destination: hotel.ville,
          guests: 2,
          rooms: 1
        },
        dates: {
          checkIn: '',
          checkOut: ''
        }
      }
    })
  }

  // Données par défaut pour les équipements et photos (fallback)
  const defaultEquipements = ["WiFi gratuit", "Climatisation", "Room service", "Petit-déjeuner", "Parking sécurisé", "Piscine", "Spa", "Restaurant"]
  const defaultPhotos = [
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80"
  ]

  // Utiliser les données de l'hôtel ou les valeurs par défaut
  const hotelData = hotel || publicHotelService.getStaticHotelData()[0]
  const hotelNom = hotelData?.nom || "Amazone Hotel Tuléar"
  const hotelDescription = hotelData?.description || "Votre oasis de confort au cœur de Tuléar. Découvrez un havre de paix où luxe et authenticité se rencontrent pour créer une expérience inoubliable."
  const hotelVille = hotelData?.ville || "Tuléar"
  const hotelAdresse = hotelData?.adresse || "Boulevard Lyautey, 601 Toliara, Madagascar"
  const hotelTelephone = hotelData?.telephone || "+261 34 12 345 67"
  const hotelEmail = hotelData?.email || "contact@amazonehotel.example"
  const hotelPhotos = hotelData?.photos ? (Array.isArray(hotelData.photos) ? hotelData.photos.map(photo => photo.url || photo) : defaultPhotos) : defaultPhotos
  const hotelEquipements = hotelData?.equipements || defaultEquipements
  const hotelNote = hotelData?.note || hotelData?.noteMoyenne || 4
  const hotelAvisCount = hotelData?.avis_count || hotelData?.avisCount || 156

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative h-96 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative z-10 container mx-auto px-6 h-full flex items-center">
          <div className="text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{hotelNom}</h1>
            <p className="text-xl text-blue-100 max-w-2xl">{hotelDescription}</p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 py-12">
        {/* Galerie de photos */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">Galerie de l'Hôtel</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hotelPhotos.map((photo, index) => (
              <div key={index} className="rounded-2xl overflow-hidden shadow-lg">
                <img 
                  src={photo} 
                  alt={`${hotelNom} - Photo ${index + 1}`}
                  className="w-full h-64 object-cover hover:scale-110 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Informations de l'hôtel */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">À propos de notre hôtel</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <p className="text-gray-600 text-lg mb-6">
                Situé au cœur de {hotelVille}, l'{hotelNom} vous accueille dans une ambiance chaleureuse 
                et authentique. Notre établissement allie le confort moderne à l'authenticité 
                malgache pour vous offrir un séjour mémorable.
              </p>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <svg className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  <div>
                    <p className="font-semibold text-gray-800">Adresse</p>
                    <p className="text-gray-600">{hotelAdresse}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <div>
                    <p className="font-semibold text-gray-800">Téléphone</p>
                    <p className="text-gray-600">{hotelTelephone}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <svg className="w-6 h-6 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div>
                    <p className="font-semibold text-gray-800">Email</p>
                    <a href={`mailto:${hotelEmail}`} className="text-blue-600 hover:underline">
                      {hotelEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Équipements & Services</h3>
              <div className="grid grid-cols-2 gap-3">
                {hotelEquipements.map((equipement, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">{equipement}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center bg-blue-600 text-white py-12 rounded-2xl">
          <h2 className="text-3xl font-bold mb-4">Prêt à réserver ?</h2>
          <p className="text-xl mb-8">Découvrez nos chambres et trouvez celle qui vous convient</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={handleVoirChambres}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition duration-200"
            >
              Voir nos chambres
            </button>
            <Link
              to="/contact"
              className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition duration-200"
            >
              Nous contacter
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}