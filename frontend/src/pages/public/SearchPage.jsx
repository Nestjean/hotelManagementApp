import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Icônes SVG personnalisées
const SearchIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
)

const CalendarIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
)

const UsersIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
)

const BabyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)

const MapPinIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

export default function SearchPage() {
  const location = useLocation()
  const navigate = useNavigate()
  
  const initialParams = location.state?.searchParams || {
    destination: 'Tuléar',
    checkIn: '',
    checkOut: '',
    adultes: 2,
    enfants: 0
  }

  const [searchParams, setSearchParams] = useState(initialParams)

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchParams.checkIn || !searchParams.checkOut) {
      alert('Veuillez sélectionner les dates d\'arrivée et de départ')
      return
    }
    
    if (new Date(searchParams.checkIn) >= new Date(searchParams.checkOut)) {
      alert('La date d\'arrivée doit être avant la date de départ')
      return
    }

    console.log('Recherche avec params:', searchParams)
    navigate(`/hotels/9/chambres`, { 
      state: { 
        searchParams,
        dates: {
          checkIn: searchParams.checkIn,
          checkOut: searchParams.checkOut
        }
      } 
    })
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

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 py-12 px-4">
      <div className="container mx-auto max-w-5xl">
        {/* En-tête */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4 shadow-lg">
            <div className="text-white">
              <SearchIcon />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Trouvez Votre Chambre Idéale
          </h1>
          <p className="text-gray-600 text-lg">
            Remplissez les informations ci-dessous pour découvrir nos meilleures offres
          </p>
        </div>

        {/* Formulaire */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
            <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
              <CalendarIcon />
              Détails de votre réservation
            </h2>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Destination */}
              <div className="lg:col-span-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <div className="text-blue-600">
                    <MapPinIcon />
                  </div>
                  Destination
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchParams.destination}
                    readOnly
                    className="w-full px-5 py-4 pl-12 border-2 border-gray-200 rounded-xl bg-gray-50 cursor-not-allowed text-gray-700 font-medium"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <MapPinIcon />
                  </div>
                </div>
              </div>

              {/* Date d'arrivée */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <div className="text-blue-600">
                    <CalendarIcon />
                  </div>
                  Date d'arrivée
                </label>
                <input
                  type="date"
                  value={searchParams.checkIn}
                  onChange={(e) => handleInputChange('checkIn', e.target.value)}
                  min={today}
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-blue-300"
                  required
                />
              </div>

              {/* Date de départ */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <div className="text-blue-600">
                    <CalendarIcon />
                  </div>
                  Date de départ
                </label>
                <input
                  type="date"
                  value={searchParams.checkOut}
                  onChange={(e) => handleInputChange('checkOut', e.target.value)}
                  min={searchParams.checkIn || today}
                  className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-blue-300"
                  required
                />
              </div>

              {/* Nombre d'adultes */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <div className="text-blue-600">
                    <UsersIcon />
                  </div>
                  Nombre d'adultes
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={searchParams.adultes}
                    onChange={(e) => handleInputChange('adultes', e.target.value)}
                    min="1"
                    max="10"
                    className="w-full px-5 py-4 pl-12 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-blue-300"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <UsersIcon />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">Minimum 1 adulte</p>
              </div>

              {/* Nombre d'enfants */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <div className="text-blue-600">
                    <BabyIcon />
                  </div>
                  Nombre d'enfants
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={searchParams.enfants}
                    onChange={(e) => handleInputChange('enfants', e.target.value)}
                    min="0"
                    max="10"
                    className="w-full px-5 py-4 pl-12 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-blue-300"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <BabyIcon />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">Facultatif (0-17 ans)</p>
              </div>
            </div>

            {/* Résumé */}
            <div className="bg-blue-50 border-2 border-blue-100 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <div className="text-blue-600">
                  <SearchIcon />
                </div>
                Résumé de votre recherche
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Destination:</span>
                  <p className="font-semibold text-gray-800">{searchParams.destination}</p>
                </div>
                <div>
                  <span className="text-gray-600">Voyageurs:</span>
                  <p className="font-semibold text-gray-800">
                    {searchParams.adultes} adulte{searchParams.adultes > 1 ? 's' : ''}
                    {searchParams.enfants > 0 && `, ${searchParams.enfants} enfant${searchParams.enfants > 1 ? 's' : ''}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Bouton */}
            <button
              onClick={handleSearch}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-5 px-8 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl flex items-center justify-center gap-3 text-lg"
            >
              <SearchIcon />
              Rechercher les chambres disponibles
            </button>

            <p className="text-center text-sm text-gray-500 mt-4">
              Réservation sécurisée • Confirmation instantanée • Annulation flexible
            </p>
          </div>
        </div>

        {/* Informations supplémentaires */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="text-2xl font-bold text-blue-600 mb-1">+500</div>
            <div className="text-sm text-gray-600">Chambres disponibles</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="text-2xl font-bold text-blue-600 mb-1">24/7</div>
            <div className="text-sm text-gray-600">Service client</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-md">
            <div className="text-2xl font-bold text-blue-600 mb-1">4.8★</div>
            <div className="text-sm text-gray-600">Note moyenne</div>
          </div>
        </div>
      </div>
    </div>
  )
}